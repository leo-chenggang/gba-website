// 登录页强制动态渲染（force-dynamic）
// 根因（登录闪退）：/login 原本是静态预渲染页（○ Static），Next.js 默认返回 s-maxage=31536000（缓存 1 年），
// 且 headers()/middleware 对静态页（预渲染缓存直出）不生效 → 浏览器缓存旧 HTML → build ID 变更后引用旧 JS → hydration 失败 → 闪退。
// 逆向方法論：force-dynamic 使页面每次请求服务端渲染（默认 no-store），杜绝缓存旧 HTML，是修静态页缓存的可靠做法。
export const dynamic = 'force-dynamic'

export default function LoginLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>
}
