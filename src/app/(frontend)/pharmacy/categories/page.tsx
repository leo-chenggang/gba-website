import Link from 'next/link'

const categories = [
  { key: 'prescription', label: '处方药 & 非处方药', icon: '💊', desc: '需要医生处方的专业药品及常用非处方药', href: '/pharmacy/prescription' },
  { key: 'supplements',  label: '保健品 & 医疗器械', icon: '🌿', desc: '健康补充品及家用医疗设备', href: '/pharmacy/supplements' },
]

export default function CategoriesPage() {
  return (
    <div>
      <section className="bg-gradient-to-br from-[#0A2647] to-[#0d3060] text-white py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <h1 className="text-4xl font-bold mb-3">药品分类</h1>
          <p className="text-gray-300">按类别浏览药品</p>
        </div>
      </section>
      <section className="py-16">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {categories.map((c) => (
              <Link key={c.key} href={c.href}
                className="bg-white rounded-xl border border-gray-100 p-8 hover:shadow-lg hover:border-[#C9A84C]/30 transition-all text-center"
              >
                <p className="text-5xl mb-4">{c.icon}</p>
                <h3 className="text-xl font-bold text-[#0A2647] mb-2">{c.label}</h3>
                <p className="text-sm text-gray-500">{c.desc}</p>
              </Link>
            ))}
          </div>
        </div>
      </section>
    </div>
  )
}