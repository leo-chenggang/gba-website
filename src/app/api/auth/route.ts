import { cookies } from 'next/headers'
import { NextResponse } from 'next/server'
import {
  validatePassword,
  signAdminToken,
  SESSION_COOKIE,
  checkLoginRateLimit,
  recordLoginFailure,
  clearLoginFailures,
} from '@/lib/auth'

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

  // 解析請求體（格式錯誤時返回 400，避免異常吞掉）
  let password: string
  try {
    const body = await request.json()
    password = typeof body?.password === 'string' ? body.password : ''
  } catch {
    return NextResponse.json({ error: '请求格式错误' }, { status: 400 })
  }

  if (!password || !validatePassword(password)) {
    recordLoginFailure(ip)
    // 通用錯誤訊息：不暴露「密碼是否正確」（防枚舉），前端統一提示
    return NextResponse.json({ error: '登录失败，请检查密码' }, { status: 401 })
  }

  clearLoginFailures(ip)
  const token = signAdminToken()
  const cookieStore = await cookies()
  cookieStore.set(SESSION_COOKIE, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    maxAge: 60 * 60 * 24,
    path: '/',
  })
  return NextResponse.json({ success: true })
}

export async function DELETE() {
  const cookieStore = await cookies()
  cookieStore.delete(SESSION_COOKIE)
  return NextResponse.json({ success: true })
}
