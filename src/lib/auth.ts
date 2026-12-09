import { cookies } from 'next/headers'
import jwt from 'jsonwebtoken'
import bcrypt from 'bcryptjs'

// 管理後台鑑權：JWT 簽名（不可偽造）+ bcrypt 密碼哈希 + 24h 短 session
// 逆向方法論（國際頂級登錄方案）：不可偽造的 session token（簽名）+ 密碼加鹽哈希 + admin 短 session + 安全 cookie

const ADMIN_JWT_SECRET = process.env.ADMIN_JWT_SECRET || 'admin-jwt-secret-change-me'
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
  return jwt.sign({ role: 'admin' }, ADMIN_JWT_SECRET, { expiresIn: SESSION_TTL })
}

export { SESSION_COOKIE }
