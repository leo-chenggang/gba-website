import Link from 'next/link'

const TABS = [
  { href: '/services', label: '服务总览', key: 'all' },
  { href: '/services/teleconsultation', label: '远程问诊', key: 'teleconsultation' },
  { href: '/services/drug-registration-hk', label: '药品注册', key: 'drug-registration-hk' },
  { href: '/services/health-app', label: '健康App', key: 'health-app' },
  { href: '/services/pharmacy-delivery', label: '药房配送', key: 'pharmacy-delivery' },
  { href: '/services/b2b', label: 'B2B合作', key: 'b2b' },
]

export default function ServiceTabs({ current }: { current: string }) {
  return (
    <div className="bg-white border-b border-gray-100 overflow-x-auto">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3 flex gap-2">
        {TABS.map((t) => (
          <Link
            key={t.key}
            href={t.href}
            className={`px-4 py-2 text-sm rounded-lg font-semibold whitespace-nowrap transition-colors ${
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
