import Link from 'next/link'

const TABS = [
  { href: '/health-info/news', label: '全部', key: '全部' },
  { href: '/health-info/company', label: '公司新闻', key: '公司新闻' },
  { href: '/health-info/knowledge', label: '健康资讯', key: '健康资讯' },
  { href: '/health-info/industry', label: '行业动态', key: '行业动态' },
  { href: '/health-info/policy', label: '政策法规', key: '政策法规' },
]

export default function NewsCategoryTabs({ current }: { current: string }) {
  return (
    <div className="bg-white border-b border-gray-100">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3">
        <div className="flex flex-wrap gap-2">
          {TABS.map((t) => (
            <Link
              key={t.key}
              href={t.href}
              className={`px-4 py-2 text-sm rounded-lg font-semibold transition-colors ${
                t.key === current
                  ? 'bg-[#0A2647] text-white'
                  : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
              }`}
            >
              {t.label}
            </Link>
          ))}
        </div>
      </div>
    </div>
  )
}
