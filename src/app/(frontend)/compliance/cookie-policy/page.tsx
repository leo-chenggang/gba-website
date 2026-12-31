export default function CookiePolicyPage() {
  return (
    <div>
      <section className="bg-gradient-to-br from-[var(--brand-navy)] to-brand-navy-soft text-white py-16">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <h1 className="text-4xl font-bold mb-3">Cookie 政策</h1>
          <p className="text-gray-300">Cookie 使用说明</p>
        </div>
      </section>
      <section className="py-16">
        <article className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 prose prose-gray max-w-none text-gray-600">
          <h2>什么是 Cookie</h2>
          <p>Cookie 是存储在您设备上的小型文本文件，用于记住您的偏好和提升浏览体验。</p>
          <h2>我们使用的 Cookie</h2>
          <p><strong>必要 Cookie：</strong>用于网站基本功能，如登录状态保持。</p>
          <p><strong>分析 Cookie：</strong>帮助我们了解网站使用情况，持续改进服务。</p>
          <h2>管理 Cookie</h2>
          <p>您可以在浏览器设置中禁用 Cookie，但这可能影响部分功能的使用。</p>
        </article>
      </section>
    </div>
  )
}