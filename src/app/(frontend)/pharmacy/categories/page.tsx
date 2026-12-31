import Link from 'next/link'
import { Pill, Leaf } from 'lucide-react'

const categories = [
  { key: 'prescription', label: '处方药', icon: Pill, desc: '需要医生处方的专业药品及常用非处方药', href: '/pharmacy/prescription' },
  { key: 'supplements', label: '保健品', icon: Leaf, desc: '健康补充品及家用医疗设备', href: '/pharmacy/supplements' },
]

export default function CategoriesPage() {
  return (
    <div>
      <section className="bg-gradient-to-br from-[var(--brand-navy)] to-brand-navy-soft text-white py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <h1 className="text-4xl font-bold mb-3">药品分类</h1>
          <p className="text-gray-300">按类别浏览药品</p>
        </div>
      </section>
      <section className="py-16">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {categories.map((c) => {
              const Icon = c.icon
              return (
                <Link key={c.key} href={c.href}
                  className="bg-white rounded-xl border border-gray-100 p-8 hover:shadow-lg hover:border-[var(--brand-gold)]/30 transition-all text-center"
                >
                  <Icon className="w-12 h-12 text-[var(--brand-navy)] mx-auto mb-4" />
                  <h3 className="text-xl font-bold text-[var(--brand-navy)] mb-2">{c.label}</h3>
                  <p className="text-sm text-gray-500">{c.desc}</p>
                </Link>
              )
            })}
          </div>
        </div>
      </section>
    </div>
  )
}
