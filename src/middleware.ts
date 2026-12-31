import { NextResponse } from 'next/server'
import type { NextRequest } from 'next/server'
import { verifyCookie } from '@/lib/gate/cookie-sign'

// ════════════════════════════════════════════════════════════════
// P3_01 §3.4 第一层：轻量 Edge 门禁（Web Crypto，严禁 Prisma）
// + §3.5 微信/搜索引擎爬虫 HEAD 预检脱敏
// Next.js 16 文件约定：middleware.ts → proxy.ts（导出 proxy 函数）
// 权威校验（回查 PostgreSQL）在第二层 Node Route Handler / Server Component
// ════════════════════════════════════════════════════════════════

const COOKIE_NAME = process.env.NODE_ENV === 'production' ? '__Host-gbals_pg' : 'gbals_pg_dev'

// 受机构码准入保护的路径（权益包配置器、订单、问诊等）
const GATED_PATHS = ['/rights', '/rights/b2b', '/rights/redeem', '/gate']

export async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl
  const isGated = GATED_PATHS.some((p) => pathname === p || pathname.startsWith(`${p}/`))

  // §3.5 微信/爬虫 HEAD 预检：受保护内页返回 noindex + 脱敏，绝不泄露报价/处方/机构数据
  if (request.method === 'HEAD' && isGated) {
    return new NextResponse(null, {
      status: 200,
      headers: {
        'X-Robots-Tag': 'noindex, nofollow',
        'Cache-Control': 'no-store',
      },
    })
  }

  const response = NextResponse.next()

  // 强制 no-cache：每次请求回源，杜绝缓存旧 HTML（含旧 JS 引用）
  response.headers.set('Cache-Control', 'no-store, no-cache, must-revalidate, max-age=0')
  response.headers.set('Pragma', 'no-cache')
  response.headers.set('Expires', '0')

  // 安全响应头
  response.headers.set('X-Content-Type-Options', 'nosniff')
  response.headers.set('X-Frame-Options', 'DENY')
  response.headers.set('Referrer-Policy', 'strict-origin-when-cross-origin')

  // §3.4 第一层：Cookie HMAC 轻量校验（仅证明 Cookie 是服务端签发、未被篡改；权威校验在 Node 层）
  if (isGated) {
    const raw = request.cookies.get(COOKIE_NAME)?.value
    if (raw) {
      const token = await verifyCookie(raw)
      if (!token) {
        // Cookie 被篡改（hmac 不匹配）→ 清除 + 强制重新验码
        response.cookies.set(COOKIE_NAME, '', { maxAge: 0, path: '/' })
      }
    }
  }

  return response
}

export const config = {
  matcher: ['/login', '/admin/:path*', '/gate', '/rights/:path*'],
}
