'use client'

import { useEffect, useMemo, useState } from 'react'
import { Search } from 'lucide-react'

interface DrugItem {
  id: number
  genericName: string
  genericNameEn: string | null
  cnBrandName: string
  cnPrice: string | null
  hkBrandName: string
  hkPrice: string | null
  hkRegNo: string | null
  activeIngredient: string | null
  dosage: string | null
  indication: string | null
  category: string
}

export default function DrugComparisonTable() {
  const [items, setItems] = useState<DrugItem[]>([])
  const [loading, setLoading] = useState(true)
  const [activeCategory, setActiveCategory] = useState<string>('全部')
  const [query, setQuery] = useState('')

  useEffect(() => {
    fetch('/api/drug-comparison')
      .then((r) => r.json())
      .then((d) => {
        setItems((d.items || []).filter((i: DrugItem & { isActive: boolean }) => i.isActive !== false))
        setLoading(false)
      })
      .catch(() => setLoading(false))
  }, [])

  // 动态提取分类
  const categories = useMemo(() => {
    const cats = Array.from(new Set(items.map((i) => i.category)))
    return ['全部', ...cats]
  }, [items])

  // 按分类 + 搜索词过滤
  const filtered = useMemo(() => {
    return items.filter((i) => {
      const matchCat = activeCategory === '全部' || i.category === activeCategory
      const q = query.trim().toLowerCase()
      const matchQuery = !q || [
        i.genericName, i.genericNameEn || '', i.cnBrandName, i.hkBrandName,
        i.activeIngredient || '', i.indication || '',
      ].some((s) => s.toLowerCase().includes(q))
      return matchCat && matchQuery
    })
  }, [items, activeCategory, query])

  if (loading) return null

  return (
    <section className="py-16 bg-gradient-to-b from-gray-50 to-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-8">
          <h2 className="text-3xl font-bold text-[#0A2647] mb-2">内地与香港常用慢性病药品对照</h2>
          <p className="text-gray-500 text-sm">通用名一致 · 香港注册原研药 ↔ 内地常用药对照 · 价格仅供参考</p>
        </div>

        {/* 搜索框 */}
        <div className="max-w-xl mx-auto mb-6 relative">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="搜索通用名、商品名、活性成分、适应症..."
            className="w-full pl-10 pr-4 py-3 rounded-xl border-2 border-gray-200 focus:border-[#0A2647] focus:ring-4 focus:ring-[#0A2647]/10 outline-none text-sm placeholder-gray-400 bg-white transition-all"
          />
        </div>

        {/* 分类 tab */}
        <div className="flex flex-wrap justify-center gap-2 mb-8">
          {categories.map((cat) => (
            <button
              key={cat}
              onClick={() => setActiveCategory(cat)}
              className={`px-4 py-2 rounded-full text-sm font-medium transition-colors ${
                activeCategory === cat
                  ? 'bg-[#0A2647] text-white'
                  : 'bg-white text-gray-600 border border-gray-200 hover:border-[#0A2647] hover:text-[#0A2647]'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        {/* 对照表 */}
        {filtered.length === 0 ? (
          <div className="text-center py-12 text-gray-400 text-sm">未找到匹配的药品</div>
        ) : (
          <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-sm min-w-[800px]">
                <thead>
                  <tr className="bg-gray-50 text-left">
                    <th className="px-4 py-3 font-semibold text-gray-600 text-xs whitespace-nowrap">化学通用名</th>
                    <th className="px-4 py-3 font-semibold text-gray-600 text-xs whitespace-nowrap">内地商品名 / 参考价</th>
                    <th className="px-4 py-3 font-semibold text-gray-600 text-xs whitespace-nowrap">香港商品名 / 参考价</th>
                    <th className="px-4 py-3 font-semibold text-gray-600 text-xs whitespace-nowrap">适应症</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-50">
                  {filtered.map((drug) => (
                    <tr key={drug.id} className="hover:bg-gray-50 transition-colors align-top">
                      {/* 通用名 + 活性成分 + 剂量 */}
                      <td className="px-4 py-3.5">
                        <p className="font-semibold text-[#0A2647]">{drug.genericName}</p>
                        {drug.genericNameEn && <p className="text-xs text-gray-400 mt-0.5">{drug.genericNameEn}</p>}
                        {drug.activeIngredient && (
                          <p className="text-[11px] text-gray-400 mt-1">{drug.activeIngredient}</p>
                        )}
                        {drug.dosage && (
                          <span className="inline-block mt-1.5 px-2 py-0.5 rounded text-[11px] bg-gray-100 text-gray-600">{drug.dosage}</span>
                        )}
                      </td>
                      {/* 内地 */}
                      <td className="px-4 py-3.5">
                        <p className="font-medium text-[#0A2647]">{drug.cnBrandName}</p>
                        {drug.cnPrice && <p className="text-xs text-gray-500 mt-1 whitespace-pre-line">{drug.cnPrice}</p>}
                      </td>
                      {/* 香港 */}
                      <td className="px-4 py-3.5">
                        <p className="font-medium text-[#C9A84C]">{drug.hkBrandName}</p>
                        {drug.hkPrice && <p className="text-xs text-gray-500 mt-1 whitespace-pre-line">{drug.hkPrice}</p>}
                        {drug.hkRegNo && (
                          <span className="inline-block mt-1.5 px-2 py-0.5 rounded text-[11px] bg-[#0A2647]/5 text-[#0A2647] font-medium">
                            注册号 {drug.hkRegNo}
                          </span>
                        )}
                      </td>
                      {/* 适应症 */}
                      <td className="px-4 py-3.5 text-gray-600 text-xs leading-relaxed max-w-xs">
                        {drug.indication || '—'}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <div className="px-4 py-3 border-t border-gray-100 text-center">
              <p className="text-xs text-gray-400">
                * 价格仅供参考，实际价格以当地药房为准 · 处方药须经医生评估后凭处方购买 · 数据更新时间：2026年12月
              </p>
            </div>
          </div>
        )}
      </div>
    </section>
  )
}
