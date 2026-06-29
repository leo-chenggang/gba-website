'use client'

import { useEffect, useState, useRef } from 'react'

interface DrugItem {
  id: number
  genericName: string
  genericNameEn: string | null
  cnBrandName: string
  cnPrice: string | null
  hkBrandName: string
  hkPrice: string | null
  category: string
}

const CATEGORY_LABELS: Record<string, string> = {
  '降压药': '降压药 (Antihypertensives)',
  '降脂药': '降脂药 (Lipid-lowering)',
  '降糖药': '降糖药 (Antidiabetics)',
  '呼吸系统': '呼吸系统 (Respiratory)',
  '其他': '其他 (Others)',
}

const CATEGORY_COLORS: Record<string, string> = {
  '降压药': 'border-l-red-400',
  '降脂药': 'border-l-amber-400',
  '降糖药': 'border-l-blue-400',
  '呼吸系统': 'border-l-green-400',
  '其他': 'border-l-gray-400',
}

export default function DrugComparisonTable() {
  const [items, setItems] = useState<DrugItem[]>([])
  const [loading, setLoading] = useState(true)
  const [expanded, setExpanded] = useState(false)
  const timeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null)

  useEffect(() => {
    fetch('/api/drug-comparison')
      .then(r => r.json())
      .then(d => { setItems(d.items?.filter((i: DrugItem & { isActive: boolean }) => (i as any).isActive !== false) || []); setLoading(false) })
      .catch(() => setLoading(false))
  }, [])

  const handleMouseEnter = () => {
    if (timeoutRef.current) clearTimeout(timeoutRef.current)
    setExpanded(true)
  }

  const handleMouseLeave = () => {
    timeoutRef.current = setTimeout(() => setExpanded(false), 300)
  }

  // Group by category
  const grouped: Record<string, DrugItem[]> = {}
  for (const item of items) {
    if (!grouped[item.category]) grouped[item.category] = []
    grouped[item.category].push(item)
  }

  if (loading) return null

  return (
    <section className="py-16 bg-gradient-to-b from-gray-50 to-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-8">
          <h2 className="text-3xl font-bold text-[#0A2647] mb-2">内地与香港常用慢性病药品对照</h2>
          <p className="text-gray-500 text-sm">鼠标悬停查看完整对照表</p>
        </div>

        {/* Trigger bar */}
        <div
          className="relative"
          onMouseEnter={handleMouseEnter}
          onMouseLeave={handleMouseLeave}
        >
          {/* Collapsed state */}
          <div className={`bg-white rounded-xl shadow-md border border-gray-200 p-5 cursor-pointer transition-all duration-300 hover:shadow-lg ${expanded ? 'rounded-b-none border-b-0' : ''}`}>
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <span className="text-2xl">💊</span>
                <div>
                  <p className="font-semibold text-[#0A2647]">慢性病药品内地 ↔ 香港对照</p>
                  <p className="text-xs text-gray-400 mt-0.5">
                    覆盖 {Object.keys(grouped).length} 个类别 · {items.length} 种药品 · 鼠标悬停展开详情
                  </p>
                </div>
              </div>
              <span className={`text-gray-400 transition-transform duration-300 ${expanded ? 'rotate-180' : ''}`}>
                ▼
              </span>
            </div>
          </div>

          {/* Expanded dropdown */}
          <div className={`absolute left-0 right-0 z-50 bg-white shadow-2xl border border-gray-200 border-t-0 rounded-b-xl overflow-hidden transition-all duration-300 ${
            expanded ? 'max-h-[600px] opacity-100' : 'max-h-0 opacity-0 pointer-events-none'
          }`}>
            <div className="overflow-y-auto max-h-[550px] p-6">
              {Object.entries(grouped).map(([category, drugs]) => (
                <div key={category} className="mb-6 last:mb-0">
                  <h3 className="text-sm font-bold text-[#0A2647] mb-3 pb-2 border-b border-gray-100">
                    {CATEGORY_LABELS[category] || category}
                  </h3>
                  <div className="overflow-x-auto">
                    <table className="w-full text-sm">
                      <thead>
                        <tr className="bg-gray-50 text-left">
                          <th className="px-3 py-2 font-semibold text-gray-600 text-xs whitespace-nowrap">化学通用名</th>
                          <th className="px-3 py-2 font-semibold text-gray-600 text-xs whitespace-nowrap">内地商品名</th>
                          <th className="px-3 py-2 font-semibold text-gray-600 text-xs whitespace-nowrap">内地参考价 (¥)</th>
                          <th className="px-3 py-2 font-semibold text-gray-600 text-xs whitespace-nowrap">香港商品名</th>
                          <th className="px-3 py-2 font-semibold text-gray-600 text-xs whitespace-nowrap">香港参考价 (HK$)</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-gray-50">
                        {drugs.map(drug => (
                          <tr key={drug.id} className={`border-l-4 ${CATEGORY_COLORS[category] || 'border-l-gray-300'} hover:bg-gray-50 transition-colors`}>
                            <td className="px-3 py-2.5 font-medium text-gray-800">
                              {drug.genericName}
                              {drug.genericNameEn && <span className="block text-xs text-gray-400 mt-0.5">{drug.genericNameEn}</span>}
                            </td>
                            <td className="px-3 py-2.5 text-[#0A2647] font-medium">{drug.cnBrandName}</td>
                            <td className="px-3 py-2.5 text-xs text-gray-500 whitespace-pre-line">{drug.cnPrice || '—'}</td>
                            <td className="px-3 py-2.5 text-[#C9A84C] font-medium">{drug.hkBrandName}</td>
                            <td className="px-3 py-2.5 text-xs text-gray-500 whitespace-pre-line">{drug.hkPrice || '—'}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              ))}

              <div className="mt-4 pt-4 border-t border-gray-100 text-center">
                <p className="text-xs text-gray-400">
                  * 价格仅供参考，实际价格以当地药房为准 · 数据更新时间：2026年6月
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
