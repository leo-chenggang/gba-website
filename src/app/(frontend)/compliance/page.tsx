import Link from 'next/link'

const pages = [
  { href: '/compliance/privacy-policy', icon: '🔒', title: '隐私政策', desc: '个人信息收集与使用说明' },
  { href: '/compliance/terms-of-service', icon: '📄', title: '服务条款', desc: '使用服务的权利与义务' },
  { href: '/compliance/data-security', icon: '🛡️', title: '数据安全', desc: '数据保护与安全措施' },
  { href: '/compliance/cookie-policy', icon: '🍪', title: 'Cookie 政策', desc: 'Cookie 使用说明' },
]

export default function CompliancePage() {
  return (
    <div>
      <section className="bg-gradient-to-br from-[var(--brand-navy)] to-brand-navy-soft text-white py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <h1 className="text-4xl font-bold mb-3">合规中心</h1>
          <p className="text-gray-300">合规经营，值得信赖</p>
        </div>
      </section>
      <section className="py-16">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {pages.map((p) => (
              <Link key={p.href} href={p.href}
                className="bg-white rounded-xl border border-gray-100 p-6 hover:shadow-lg hover:border-[var(--brand-gold)]/30 transition-all flex gap-4"
              >
                <span className="text-3xl">{p.icon}</span>
                <div>
                  <h3 className="font-semibold text-[var(--brand-navy)]">{p.title}</h3>
                  <p className="text-sm text-gray-500">{p.desc}</p>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>
    </div>
  )
}