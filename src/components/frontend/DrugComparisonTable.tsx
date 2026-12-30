'use client'

import { useEffect, useMemo, useState } from 'react'
import { Search, ChevronDown } from 'lucide-react'

interface DrugItem {
  id: number
  genericName: string
  genericNameEn: string | null
  cnBrandName: string
  hkBrandName: string
  hkRegNo: string | null
  activeIngredient: string | null
  dosage: string | null
  indication: string | null
  category: string
}

export default function DrugComparisonTable() {
  const [items, setItems] = useState<DrugItem[]>([])
  const [loading, setLoading] = useState(true)
  const [query, setQuery] = useState('')
  const [openCats, setOpenCats] = useState<Set<string>>(new Set())

  useEffect(() => {
    fetch('/api/drug-comparison')
      .then((r) => r.json())
      .then((d) => {
        const list = (d.items || []).filter((i: DrugItem & { isActive: boolean }) => i.isActive !== false)
        setItems(list)
        // 默认展开第一个分类
        const first = list[0]?.category
        if (first) setOpenCats(new Set([first]))
        setLoading(false)
      })
      .catch(() => setLoading(false))
  }, [])

  // 按分类分组（保持 seed 顺序）
  const groups = useMemo(() => {
    const map = new Map<string, DrugItem[]>()
    for (const item of items) {
      const arr = map.get(item.category) || []
      arr.push(item)
      map.set(item.category, arr)
    }
    return Array.from(map.entries()).map(([category, list]) => ({ category, list }))
  }, [items])

  // 搜索过滤
  const isSearching = query.trim().length > 0
  const filteredGroups = useMemo(() => {
    if (!isSearching) return groups
    const q = query.trim().toLowerCase()
    return groups
      .map((g) => ({
        category: g.category,
        list: g.list.filter((i) =>
          [i.genericName, i.genericNameEn || '', i.cnBrandName, i.hkBrandName, i.activeIngredient || '', i.indication || '']
            .some((s) => s.toLowerCase().includes(q))
        ),
      }))
      .filter((g) => g.list.length > 0)
  }, [groups, query, isSearching])

  const toggleCat = (cat: string) => {
    setOpenCats((prev) => {
      const next = new Set(prev)
      if (next.has(cat)) next.delete(cat)
      else next.add(cat)
      return next
    })
  }

  if (loading) return null

  return (
    <section className="py-16 bg-gradient-to-b from-gray-50 to-white">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-8">
          <h2 className="text-3xl font-bold text-[var(--brand-navy)] mb-2">内地与香港常用慢性病药品对照</h2>
          <p className="text-gray-500 text-sm">同一通用名 · 香港注册原研药 ↔ 内地常用药对照 · 按慢性病主题分组</p>
        </div>

        {/* 搜索框 */}
        <div className="max-w-xl mx-auto mb-8 relative">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="搜索通用名、商品名、活性成分、适应症..."
            className="w-full pl-10 pr-4 py-3 rounded-xl border-2 border-gray-200 focus:border-[var(--brand-navy)] focus:ring-4 focus:ring-[var(--brand-navy)]/10 outline-none text-sm placeholder-gray-400 bg-white transition-all"
          />
        </div>

        {filteredGroups.length === 0 ? (
          <div className="text-center py-12 text-gray-400 text-sm">未找到匹配的药品</div>
        ) : (
          <div className="space-y-3">
            {filteredGroups.map((group) => {
              const isOpen = isSearching || openCats.has(group.category)
              return (
                <div key={group.category} className="bg-white rounded-xl border border-gray-100 shadow-sm overflow-hidden">
                  {/* 分类折叠头 */}
                  <button
                    onClick={() => toggleCat(group.category)}
                    className="w-full flex items-center justify-between px-5 py-4 hover:bg-gray-50 transition-colors text-left"
                  >
                    <div className="flex items-center gap-3">
                      <span className="w-1.5 h-5 bg-[var(--brand-gold)] rounded-full"></span>
                      <span className="font-semibold text-[var(--brand-navy)]">{group.category}</span>
                      <span className="text-xs text-gray-400 bg-gray-100 px-2 py-0.5 rounded-full">{group.list.length} 种</span>
                    </div>
                    <ChevronDown className={`w-4 h-4 text-gray-400 transition-transform ${isOpen ? 'rotate-180' : ''}`} />
                  </button>

                  {/* 展开内容 */}
                  {isOpen && (
                    <div className="border-t border-gray-50 overflow-x-auto">
                      <table className="w-full text-sm min-w-[720px]">
                        <thead>
                          <tr className="bg-gray-50 text-left">
                            <th className="px-4 py-2.5 font-semibold text-gray-500 text-xs whitespace-nowrap">化学通用名</th>
                            <th className="px-4 py-2.5 font-semibold text-gray-500 text-xs whitespace-nowrap">内地商品名</th>
                            <th className="px-4 py-2.5 font-semibold text-gray-500 text-xs whitespace-nowrap">香港商品名</th>
                            <th className="px-4 py-2.5 font-semibold text-gray-500 text-xs whitespace-nowrap">适应症</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-50">
                          {group.list.map((drug) => (
                            <tr key={drug.id} className="hover:bg-gray-50 transition-colors align-top">
                              {/* 通用名 + 活性成分 + 剂量 */}
                              <td className="px-4 py-3">
                                <p className="font-semibold text-[var(--brand-navy)]">{drug.genericName}</p>
                                {drug.genericNameEn && <p className="text-xs text-gray-400 mt-0.5">{drug.genericNameEn}</p>}
                                {drug.activeIngredient && (
                                  <p className="text-[11px] text-gray-400 mt-1">{drug.activeIngredient}</p>
                                )}
                                {drug.dosage && (
                                  <span className="inline-block mt-1.5 px-2 py-0.5 rounded text-[11px] bg-gray-100 text-gray-600">{drug.dosage}</span>
                                )}
                              </td>
                              {/* 内地 */}
                              <td className="px-4 py-3">
                                <p className="font-medium text-[var(--brand-navy)]">{drug.cnBrandName}</p>
                              </td>
                              {/* 香港 */}
                              <td className="px-4 py-3">
                                <p className="font-medium text-[var(--brand-gold)]">{drug.hkBrandName}</p>
                                {drug.hkRegNo && (
                                  <span className="inline-block mt-1.5 px-2 py-0.5 rounded text-[11px] bg-[var(--brand-navy)]/5 text-[var(--brand-navy)] font-medium">
                                    注册号 {drug.hkRegNo}
                                  </span>
                                )}
                              </td>
                              {/* 适应症 */}
                              <td className="px-4 py-3 text-gray-600 text-xs leading-relaxed max-w-xs">
                                {drug.indication || '—'}
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  )}
                </div>
              )
            })}
          </div>
        )}

        {/* 数据来源诚实标注（对齐 GoodRx sourcing policy） */}
        <div className="mt-8 px-5 py-4 bg-[#F4F7FB] rounded-xl">
          <p className="text-xs text-gray-500 leading-relaxed">
            <span className="font-semibold text-gray-600">数据来源与更新时间：</span>
            香港注册药品信息（注册编号、活性成分、剂量、适应症）来自<b>香港卫生署药物办公室注册药品数据库</b>；
            内地商品名对照来自<b>《国家基本医疗保险药品目录》</b>。最后核对日期：<b>2026年12月</b>。
            处方药须经香港注册医生评估后凭处方购买，本对照表不构成医疗建议。
          </p>
        </div>
      </div>
    </section>
  )
}
