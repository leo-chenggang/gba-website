import Link from 'next/link'

const TABS = [
  { href: '/about', label: '公司简介', key: 'company' },
  { href: '/platform', label: '平台介绍', key: 'platform' },
  { href: '/about/milestones', label: '发展历程', key: 'milestones' },
  { href: '/team', label: '专业团队', key: 'team' },
  { href: '/about/compliance-credentials', label: '资质证书', key: 'credentials' },
  { href: '/about/csr', label: '社会责任', key: 'csr' },
]

export default function AboutTabs({ current }: { current: string }) {
  return (
    <div className="bg-white border-b border-gray-100">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3 flex gap-2 overflow-x-auto whitespace-nowrap scrollbar-hide">
        {TABS.map((t) => (
          <Link
            key={t.key}
            href={t.href}
            className={`px-4 py-2 text-sm rounded-lg font-semibold shrink-0 transition-colors ${
              t.key === current
                ? 'bg-[var(--brand-navy)] text-white shadow-sm'
                : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
            }`}
          >
            {t.label}
          </Link>
        ))}
      </div>
    </div>
  )
}
