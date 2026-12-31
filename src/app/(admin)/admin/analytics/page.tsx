'use client'

import { useEffect, useState } from 'react'

interface Analytics {
  totalPv: number
  totalUv: number
  todayPv: number
  todayUv: number
  trend: { date: string; pv: number }[]
  topPages: { page: string; pv: number }[]
  countries: { name: string; pv: number }[]
  cities: { name: string; pv: number }[]
  recent: { page: string; ip: string; time: string }[]
}

export default function AnalyticsPage() {
  const [data, setData] = useState<Analytics | null>(null)
  const [days, setDays] = useState(7)

  useEffect(() => {
    fetch(`/api/analytics?days=${days}`)
      .then((r) => r.json())
      .then(setData)
  }, [days])

  if (!data) return <div className="text-center py-16 text-gray-400 text-sm">加载中...</div>

  const maxTrend = Math.max(1, ...data.trend.map((t) => t.pv))
  const maxPage = Math.max(1, ...data.topPages.map((p) => p.pv))
  const maxCountry = Math.max(1, ...data.countries.map((c) => c.pv))

  const card = (label: string, value: number, sub: string, color: string) => (
    <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-5">
      <p className="text-xs text-gray-400 mb-1">{label}</p>
      <p className={`text-3xl font-bold ${color}`}>{value}</p>
      <p className="text-xs text-gray-400 mt-1">{sub}</p>
    </div>
  )

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h2 className="text-2xl font-bold text-gray-800">访客分析</h2>
          <p className="text-sm text-gray-500 mt-1">IP 分布与浏览数量（隐私友好，IP 已匿名化）</p>
        </div>
        <div className="flex gap-2">
          {[7, 30].map((d) => (
            <button key={d} onClick={() => setDays(d)}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium ${days === d ? 'bg-brand-navy text-white' : 'bg-white text-gray-600 border border-gray-200'}`}>
              近 {d} 天
            </button>
          ))}
        </div>
      </div>

      {/* 核心指标卡片（对标 Plausible） */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        {card('总浏览量 (PV)', data.totalPv, `近 ${days} 天`, 'text-brand-navy')}
        {card('独立访客 (UV)', data.totalUv, `近 ${days} 天`, 'text-brand-navy')}
        {card('今日浏览量', data.todayPv, '今日 00:00 起', 'text-brand-gold')}
        {card('今日访客', data.todayUv, '今日独立访客', 'text-brand-gold')}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* 趋势图 */}
        <div className="lg:col-span-2 bg-white rounded-xl border border-gray-100 shadow-sm p-5">
          <h3 className="font-semibold text-gray-700 mb-4">浏览量趋势</h3>
          {data.trend.length === 0 ? (
            <p className="text-sm text-gray-400 py-8 text-center">暂无数据</p>
          ) : (
            <div className="flex items-end gap-1 h-48">
              {data.trend.map((t) => (
                <div key={t.date} className="flex-1 flex flex-col items-center gap-1" title={`${t.date}: ${t.pv}`}>
                  <span className="text-[10px] text-gray-400">{t.pv}</span>
                  <div className="w-full bg-brand-navy rounded-t" style={{ height: `${(t.pv / maxTrend) * 140}px`, minHeight: '2px' }} />
                  <span className="text-[10px] text-gray-400">{t.date.slice(5)}</span>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* 热门页面 */}
        <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-5">
          <h3 className="font-semibold text-gray-700 mb-4">热门页面</h3>
          {data.topPages.length === 0 ? (
            <p className="text-sm text-gray-400 py-8 text-center">暂无数据</p>
          ) : (
            <ul className="space-y-3">
              {data.topPages.map((p) => (
                <li key={p.page}>
                  <div className="flex items-center justify-between text-sm mb-1">
                    <span className="text-gray-600 truncate flex-1 mr-2">{p.page}</span>
                    <span className="text-gray-400 text-xs">{p.pv}</span>
                  </div>
                  <div className="h-1.5 bg-gray-50 rounded-full">
                    <div className="h-full bg-brand-gold rounded-full" style={{ width: `${(p.pv / maxPage) * 100}%` }} />
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mt-6">
        {/* 国家分布 */}
        <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-5">
          <h3 className="font-semibold text-gray-700 mb-4">访客国家/地区分布</h3>
          {data.countries.length === 0 ? (
            <p className="text-sm text-gray-400 py-8 text-center">暂无数据</p>
          ) : (
            <ul className="space-y-3">
              {data.countries.map((c) => (
                <li key={c.name}>
                  <div className="flex items-center justify-between text-sm mb-1">
                    <span className="text-gray-600">{c.name}</span>
                    <span className="text-gray-400 text-xs">{c.pv}</span>
                  </div>
                  <div className="h-1.5 bg-gray-50 rounded-full">
                    <div className="h-full bg-brand-navy rounded-full" style={{ width: `${(c.pv / maxCountry) * 100}%` }} />
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>

        {/* 城市分布 */}
        <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-5">
          <h3 className="font-semibold text-gray-700 mb-4">访客城市分布</h3>
          {data.cities.length === 0 ? (
            <p className="text-sm text-gray-400 py-8 text-center">暂无数据</p>
          ) : (
            <table className="w-full text-sm">
              <tbody className="divide-y divide-gray-50">
                {data.cities.map((c) => (
                  <tr key={c.name}>
                    <td className="py-2 text-gray-600">{c.name}</td>
                    <td className="py-2 text-right text-gray-500">{c.pv} 次</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>

      {/* 最近访问 */}
      <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-5 mt-6">
          <h3 className="font-semibold text-gray-700 mb-4">最近访问</h3>
          {data.recent.length === 0 ? (
            <p className="text-sm text-gray-400 py-8 text-center">暂无数据</p>
          ) : (
            <table className="w-full text-sm">
              <tbody className="divide-y divide-gray-50">
                {data.recent.map((r, i) => (
                  <tr key={i}>
                    <td className="py-2 text-gray-600 truncate max-w-[120px]">{r.page}</td>
                    <td className="py-2 text-gray-400 font-mono text-xs">{r.ip}</td>
                    <td className="py-2 text-right text-gray-400 text-xs">{new Date(r.time).toLocaleString('zh-CN')}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
    </div>
  )
}
