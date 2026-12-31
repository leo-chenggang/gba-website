import { cookies } from 'next/headers'
import { NextResponse } from 'next/server'
import {
  validatePassword,
  signAdminToken,
  validateAdminUser,
  signAdminUserToken,
  SESSION_COOKIE,
  checkLoginRateLimit,
  recordLoginFailure,
  clearLoginFailures,
} from '@/lib/auth'
import { verifyTotp } from '@/lib/security/totp'
import { decrypt } from '@/lib/security/crypto'

// 從請求中提取客戶端真實 IP（位於 nginx 反向代理後）
// 逆向方法論：優先 X-Real-IP（nginx 設為 $remote_addr 直接 TCP 對端 IP，不可偽造），
// 次選 X-Forwarded-For 首值（客戶端可偽造，僅作兜底），防攻擊者偽造 IP 繞過限流
function getClientIp(request: Request): string {
  const xRealIp = request.headers.get('x-real-ip')
  if (xRealIp) return xRealIp.trim()
  const xff = request.headers.get('x-forwarded-for')
  if (xff) return xff.split(',')[0].trim()
  return 'unknown'
}

const COOKIE_OPTS = {
  httpOnly: true,
  secure: process.env.NODE_ENV === 'production',
  sameSite: 'lax' as const,
  maxAge: 60 * 60 * 24,
  path: '/',
}

export async function POST(request: Request) {
  const ip = getClientIp(request)

  // 限流閘：防暴力破解（15 分鐘內最多 5 次失敗，超出鎖定）
  const rate = checkLoginRateLimit(ip)
  if (!rate.allowed) {
    return NextResponse.json(
      { error: '尝试次数过多，请稍后再试' },
      { status: 429, headers: { 'Retry-After': String(rate.retryAfterSec) } },
    )
  }

  // 解析請求體（email 可选：有 email 走多角色 AdminUser，无则走旧 ADMIN_PASSWORD 过渡 fallback）
  let email = ''
  let password = ''
  let totpCode = ''
  try {
    const body = await request.json()
    email = typeof body?.email === 'string' ? body.email.trim() : ''
    password = typeof body?.password === 'string' ? body.password : ''
    totpCode = typeof body?.totpCode === 'string' ? body.totpCode : ''
  } catch {
    return NextResponse.json({ error: '请求格式错误' }, { status: 400 })
  }

  if (!password) {
    return NextResponse.json({ error: '登录失败，请检查账号和密码' }, { status: 401 })
  }

  const cookieStore = await cookies()

  // 多角色 AdminUser 登录（email 存在时）
  if (email) {
    const result = await validateAdminUser(email, password)
    if (!result.ok || !result.user) {
      recordLoginFailure(ip)
      // 通用錯誤訊息：不暴露「账号是否存在/密码是否正確/是否被禁用」（防枚舉）
      return NextResponse.json({ error: '登录失败，请检查账号和密码' }, { status: 401 })
    }
    // TOTP 二次验证（01 §二）：启用 2FA 时，密码通过后还需验证动态码
    if (result.user.totpEnabled) {
      if (!totpCode) {
        return NextResponse.json({ needTotp: true })
      }
      if (!result.user.totpSecretEnc || !verifyTotp(decrypt(result.user.totpSecretEnc), totpCode)) {
        recordLoginFailure(ip)
        return NextResponse.json({ error: '动态验证码错误' }, { status: 401 })
      }
    }
    clearLoginFailures(ip)
    const token = signAdminUserToken(result.user)
    cookieStore.set(SESSION_COOKIE, token, COOKIE_OPTS)
    return NextResponse.json({ success: true, role: result.user.role, displayName: undefined })
  }

  // 旧单一 ADMIN_PASSWORD 登录（过渡期 fallback，单一 ADMIN 角色）
  if (!validatePassword(password)) {
    recordLoginFailure(ip)
    return NextResponse.json({ error: '登录失败，请检查密码' }, { status: 401 })
  }

  clearLoginFailures(ip)
  const token = signAdminToken()
  cookieStore.set(SESSION_COOKIE, token, COOKIE_OPTS)
  return NextResponse.json({ success: true, role: 'ADMIN' })
}

export async function DELETE() {
  const cookieStore = await cookies()
  cookieStore.delete(SESSION_COOKIE)
  return NextResponse.json({ success: true })
}
