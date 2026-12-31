/** @type {import('next').NextConfig} */
const nextConfig = {
  // T1.4: 恢复 TS 类型门禁（tsc 已 0 错误，禁止 build 吞类型错误）
  typescript: {
    ignoreBuildErrors: false,
  },
  // T1.4: 关闭 X-Powered-By 响应头（避免泄露框架指纹）
  poweredByHeader: false,
  images: {
    // 本地图片已由 sharp 转 WebP（上传时），无需 next/image 二次优化
    unoptimized: true,
    remotePatterns: [
      {
        protocol: 'http',
        hostname: 'localhost',
      },
      {
        protocol: 'https',
        hostname: '**',
      },
    ],
  },
  // 管理后台数据实时性要求高：禁用 /api 所有响应的浏览器缓存
  // 根因：HTTPS 下无 Cache-Control 的 JSON 响应被浏览器启发式缓存，导致后台增删不即时显示
  async headers() {
    const noCache = [
      { key: 'Cache-Control', value: 'no-store, no-cache, must-revalidate, max-age=0' },
      { key: 'Pragma', value: 'no-cache' },
      { key: 'Expires', value: '0' },
    ]
    return [
      // API 响应禁缓存（后台增删即时显示）
      {
        source: '/api/:path*',
        headers: noCache,
      },
      // 登录页 / 后台页 HTML 禁缓存 —— 根治「登录闪退」：
      // 根因是 build ID 变更后浏览器仍缓存旧 HTML → 引用旧 JS bundle(404) → hydration 失败 → 原生表单提交 → 页面刷新无响应
      {
        source: '/login',
        headers: noCache,
      },
      {
        source: '/admin/:path*',
        headers: noCache,
      },
      // 安全响应头（逆向全球顶级 admin 方案：HSTS + nosniff + frame-ancestors + referrer-policy + CSP + Permissions-Policy）
      {
        source: '/(.*)',
        headers: [
          { key: 'Strict-Transport-Security', value: 'max-age=63072000; includeSubDomains; preload' },
          { key: 'X-Content-Type-Options', value: 'nosniff' },
          { key: 'X-Frame-Options', value: 'DENY' },
          { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
          {
            key: 'Permissions-Policy',
            value: 'camera=(), microphone=(), geolocation=(), interest-cohort=()',
          },
          {
            // CSP：平衡 Next.js inline script/style 需求 + 阻断 XSS 外联/内嵌
            key: 'Content-Security-Policy',
            value: "default-src 'self'; script-src 'self' 'unsafe-inline' 'unsafe-eval'; style-src 'self' 'unsafe-inline'; img-src 'self' data: blob: https:; font-src 'self' data:; connect-src 'self' https:; frame-ancestors 'none'; base-uri 'self'; form-action 'self'",
          },
        ],
      },
    ]
  },
}

module.exports = nextConfig
