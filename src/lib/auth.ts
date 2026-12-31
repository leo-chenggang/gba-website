import { cookies } from 'next/headers'
import jwt from 'jsonwebtoken'
import bcrypt from 'bcryptjs'
import { env } from '@/lib/env'
import prisma from '@/lib/prisma'

// 管理後台鑑權：JWT 簽名（不可偽造）+ bcrypt 密碼哈希 + 24h 短 session
// 逆向方法論（國際頂級登錄方案）：不可偽造的 session token（簽名）+ 密碼加鹽哈希 + admin 短 session + 安全 cookie

const ADMIN_JWT_SECRET = env.ADMIN_JWT_SECRET
const ADMIN_PASSWORD_HASH_B64 = process.env.ADMIN_PASSWORD_HASH_B64 || ''
const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD || ''
const SESSION_COOKIE = 'admin_session'
const SESSION_TTL = '24h' // admin 後台短 session，安全優先（原 7 天過長）

// 驗證 session：JWT 簽名校驗（失敗/過期/偽造 → false）
export async function checkAuth() {
  const cookieStore = await cookies()
  const token = cookieStore.get(SESSION_COOKIE)?.value
  if (!token) return false
  try {
    jwt.verify(token, ADMIN_JWT_SECRET)
    return true
  } catch {
    return false
  }
}

// 密碼校驗：優先 bcrypt 哈希比較（base64 存儲，避免 .env 的 $ 被 dotenv-expand 展開），無 hash 時 fallback 明文（過渡期，生產必設 hash）
export function validatePassword(password: string) {
  if (ADMIN_PASSWORD_HASH_B64) {
    const hash = Buffer.from(ADMIN_PASSWORD_HASH_B64, 'base64').toString('utf8')
    return bcrypt.compareSync(password, hash)
  }
  return password === ADMIN_PASSWORD
}

// 簽發管理員 JWT
export function signAdminToken(): string {
  return jwt.sign({ mode: 'admin' }, ADMIN_JWT_SECRET, { expiresIn: SESSION_TTL })
}

// ═══ V5.0 T2.2 多角色 AdminUser 会话（tokenVersion 踢下线）═══
export interface AdminSession {
  id: string
  email: string
  role: string
  tokenVersion: number
}

// 校验 AdminUser 会话：JWT 签名 + AdminUser 表 isActive/tokenVersion（改密/禁用/踢下线立即失效）
export async function getAdminSession(): Promise<AdminSession | null> {
  const cookieStore = await cookies()
  const token = cookieStore.get(SESSION_COOKIE)?.value
  if (!token) return null
  try {
    const payload = jwt.verify(token, ADMIN_JWT_SECRET) as {
      id?: string
      email?: string
      role?: string
      tokenVersion?: number
      mode?: string
    }
    // 兼容旧单一 ADMIN_PASSWORD 登录（无 id，mode='admin' 或 role='admin'）
    if ((payload.mode === 'admin' || payload.role === 'admin') && !payload.id) {
      return { id: 'admin', email: 'admin', role: 'ADMIN', tokenVersion: 0 }
    }
    if (!payload.id) return null
    // 查 AdminUser 表校验 isActive + tokenVersion（踢下线核心）
    const user = await prisma.adminUser.findUnique({ where: { id: payload.id } })
    if (!user || !user.isActive || user.tokenVersion !== (payload.tokenVersion ?? 0)) {
      return null
    }
    return { id: user.id, email: user.email, role: user.role, tokenVersion: user.tokenVersion }
  } catch {
    return null
  }
}

// 签发 AdminUser 多角色 JWT（带 id/email/role/tokenVersion，tokenVersion 用于改密/禁用踢下线）
export function signAdminUserToken(user: {
  id: string
  email: string
  role: string
  tokenVersion: number
}): string {
  return jwt.sign(
    { id: user.id, email: user.email, role: user.role, tokenVersion: user.tokenVersion, mode: 'admin-user' },
    ADMIN_JWT_SECRET,
    { expiresIn: SESSION_TTL }
  )
}

// 校验 AdminUser 密码 + 账号状态（通用错误，不暴露「账号不存在/密码错/已禁用」区分，防枚举）
// 账号维度限流（01 §二）：失败递增 failedAttempts，5 次失败锁定 15 分钟；成功重置
export async function validateAdminUser(
  email: string,
  password: string
): Promise<{ ok: boolean; user?: { id: string; email: string; role: string; tokenVersion: number; totpEnabled: boolean; totpSecretEnc: string | null } }> {
  const user = await prisma.adminUser.findUnique({ where: { email } })
  if (!user || !user.isActive) return { ok: false }
  if (user.lockedUntil && user.lockedUntil > new Date()) return { ok: false }
  if (!bcrypt.compareSync(password, user.passwordHash)) {
    const failed = user.failedAttempts + 1
    const lockedUntil = failed >= 5 ? new Date(Date.now() + 15 * 60 * 1000) : user.lockedUntil
    await prisma.adminUser.update({ where: { id: user.id }, data: { failedAttempts: failed, lockedUntil } })
    return { ok: false }
  }
  if (user.failedAttempts > 0) {
    await prisma.adminUser.update({ where: { id: user.id }, data: { failedAttempts: 0, lockedUntil: null } })
  }
  return { ok: true, user: { id: user.id, email: user.email, role: user.role, tokenVersion: user.tokenVersion, totpEnabled: user.totpEnabled, totpSecretEnc: user.totpSecretEnc } }
}

export { SESSION_COOKIE }

// ===== 登入限流（防暴力破解）=====
// 逆向方法論（全球頂級登入方案）：失敗次數閾值 + 鎖定窗口，防止密碼暴力破解 / 撞庫
// 單一進程記憶體 Map（pm2 fork 模式單實例，無需 Redis；重啟即清空，對單一管理員可接受）
const LOGIN_MAX_ATTEMPTS = 5                 // 窗口內最多失敗 5 次
const LOGIN_WINDOW_MS = 15 * 60 * 1000       // 計數窗口 15 分鐘
const LOGIN_LOCKOUT_MS = 15 * 60 * 1000      // 鎖定 15 分鐘

type AttemptRecord = { count: number; firstAttempt: number; lockedUntil: number }
const loginAttempts = new Map<string, AttemptRecord>()

// 檢查是否允許嘗試（返回 allowed + 剩餘重試秒數）
export function checkLoginRateLimit(ip: string): { allowed: boolean; retryAfterSec: number } {
  const now = Date.now()
  const rec = loginAttempts.get(ip)
  if (!rec) return { allowed: true, retryAfterSec: 0 }

  // 鎖定期內：直接拒絕
  if (rec.lockedUntil > now) {
    return { allowed: false, retryAfterSec: Math.ceil((rec.lockedUntil - now) / 1000) }
  }
  // 窗口已過：重置計數
  if (now - rec.firstAttempt > LOGIN_WINDOW_MS) {
    loginAttempts.delete(ip)
    return { allowed: true, retryAfterSec: 0 }
  }
  // 窗口內已達上限：進入鎖定
  if (rec.count >= LOGIN_MAX_ATTEMPTS) {
    rec.lockedUntil = now + LOGIN_LOCKOUT_MS
    return { allowed: false, retryAfterSec: Math.ceil(LOGIN_LOCKOUT_MS / 1000) }
  }
  return { allowed: true, retryAfterSec: 0 }
}

// 記錄一次登入失敗
export function recordLoginFailure(ip: string): void {
  const now = Date.now()
  const rec = loginAttempts.get(ip)
  if (!rec || now - rec.firstAttempt > LOGIN_WINDOW_MS) {
    loginAttempts.set(ip, { count: 1, firstAttempt: now, lockedUntil: 0 })
  } else {
    rec.count++
  }
}

// 登入成功：清除該 IP 失敗記錄
export function clearLoginFailures(ip: string): void {
  loginAttempts.delete(ip)
}
