export default function TermsPage() {
  return (
    <div>
      <section className="bg-gradient-to-br from-[var(--brand-navy)] to-brand-navy-soft text-white py-16">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <h1 className="text-4xl font-bold mb-3">服务条款</h1>
          <p className="text-gray-300">最后更新：2026年5月</p>
        </div>
      </section>
      <section className="py-16">
        <article className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 prose prose-gray max-w-none text-gray-600">
          <h2>服务说明</h2>
          <p>大湾区生命科技有限公司（以下简称"本公司"）通过本平台提供跨境远程问诊、药品配送、健康管理等服务。</p>
          <h2>用户责任</h2>
          <p>用户应提供真实准确的个人信息，并对使用本服务的行为负责。用户不得利用本服务从事违法活动。</p>
          <h2>免责声明</h2>
          <p>远程问诊不能替代线下就诊，紧急情况请及时就医。药品配送受跨境法规限制，部分药品可能无法配送至特定地区。</p>
          <h2>知识产权</h2>
          <p>本平台所有内容的知识产权归本公司所有，未经许可不得转载或用于商业用途。</p>
          <h2>条款变更</h2>
          <p>本公司保留修改服务条款的权利，修改后的条款将在平台上公布。</p>
        </article>
      </section>
    </div>
  )
}