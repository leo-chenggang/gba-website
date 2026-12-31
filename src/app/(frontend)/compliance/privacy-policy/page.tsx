export default function PrivacyPolicyPage() {
  return (
    <div>
      <section className="bg-gradient-to-br from-[var(--brand-navy)] to-brand-navy-soft text-white py-16">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <h1 className="text-4xl font-bold mb-3">隐私政策</h1>
          <p className="text-gray-300">最后更新：2026年5月</p>
        </div>
      </section>
      <section className="py-16">
        <article className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 prose prose-gray max-w-none text-gray-600">
          <h2>信息收集</h2>
          <p>我们仅收集提供跨境医疗服务所必需的个人信息，包括但不限于：姓名、联系方式、健康档案信息。</p>
          <h2>信息使用</h2>
          <p>收集的信息将用于：提供医疗咨询、药品配送、健康管理等服务；改进服务质量；遵守法律法规要求。</p>
          <h2>信息保护</h2>
          <p>我们采用行业标准的加密和访问控制措施保护您的个人信息，防止未经授权的访问、使用或泄露。</p>
          <h2>信息共享</h2>
          <p>未经您的明确同意，我们不会将您的个人信息分享给第三方，除非法律要求或为了保护您的切身利益。</p>
          <h2>您的权利</h2>
          <p>您有权访问、更正、删除您的个人信息，也可以随时撤回同意。请联系我们行使您的权利。</p>
        </article>
      </section>
    </div>
  )
}