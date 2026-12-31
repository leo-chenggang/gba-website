export default function DataSecurityPage() {
  return (
    <div>
      <section className="bg-gradient-to-br from-[var(--brand-navy)] to-brand-navy-soft text-white py-16">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <h1 className="text-4xl font-bold mb-3">数据安全</h1>
          <p className="text-gray-300">您的数据安全是我们的首要任务</p>
        </div>
      </section>
      <section className="py-16">
        <article className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 prose prose-gray max-w-none text-gray-600">
          <h2>加密传输</h2>
          <p>所有数据传输均采用 TLS 加密，确保您的信息在传输过程中不被窃取或篡改。</p>
          <h2>访问控制</h2>
          <p>严格的访问权限管理，只有经授权的人员才能访问您的数据，且所有访问均留痕可追溯。</p>
          <h2>数据存储</h2>
          <p>数据存储于安全可靠的云服务器，定期备份，确保数据不丢失。</p>
          <h2>合规认证</h2>
          <p>遵循《个人信息保护法》《数据安全法》等法律法规，并通过相关安全认证。</p>
        </article>
      </section>
    </div>
  )
}