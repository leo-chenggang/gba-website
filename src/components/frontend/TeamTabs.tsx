import Link from 'next/link'

const TABS = [
  { href: '/team', label: '全部', key: 'all' },
  { href: '/team/medical', label: '医疗团队', key: 'medical' },
  { href: '/team/management', label: '管理团队', key: 'management' },
  { href: '/team/advisors', label: '顾问团队', key: 'advisors' },
]

export default function TeamTabs({ current }: { current: string }) {
  return (
    <div className="bg-white border-b border-gray-100">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3 flex flex-wrap gap-2">
        {TABS.map((t) => (
          <Link
            key={t.key}
            href={t.href}
            className={`px-4 py-2 text-sm rounded-lg font-semibold transition-colors ${
              t.key === current
                ? 'bg-[var(--brand-navy)] text-white'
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
