import { NextResponse } from 'next/server'
import type { NextRequest } from 'next/server'

// 登录页 + 后台页：强制 no-cache + 安全响应头
// 根因（登录闪退）：/login 是静态预渲染页（○ Static），Next.js 默认返回 s-maxage=31536000（缓存 1 年），
// 且 next.config.js 的 headers() 对静态页（Full Route Cache HIT）不生效 → 浏览器缓存旧 HTML → build ID 变更后引用旧 JS → hydration 失败 → 原生表单提交 → 闪退。
// 逆向方法論：middleware 在页面缓存之前运行，可靠覆盖响应头，是设置静态页 no-cache 的标准做法。
export function middleware(request: NextRequest) {
  const response = NextResponse.next()

  // 强制 no-cache：每次请求都回源，杜绝缓存旧 HTML（含旧 JS 引用）
  response.headers.set('Cache-Control', 'no-store, no-cache, must-revalidate, max-age=0')
  response.headers.set('Pragma', 'no-cache')
  response.headers.set('Expires', '0')

  // 安全响应头（逆向全球顶级 admin 方案）
  response.headers.set('X-Content-Type-Options', 'nosniff')
  response.headers.set('X-Frame-Options', 'DENY')
  response.headers.set('Referrer-Policy', 'strict-origin-when-cross-origin')

  return response
}

// 仅匹配登录页与后台页（首页/前台页由 next.config.js headers() 统一加安全头）
export const config = {
  matcher: ['/login', '/admin/:path*'],
}
