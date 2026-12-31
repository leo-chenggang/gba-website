'use client'

import { useMemo, useState } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'

export type SearchDrug = {
  slug: string
  genericName: string
  hkBrandName: string
  mainlandBrand: string | null
  genericNameEn: string | null
  diseaseCategory: string
  isOriginator: boolean
  minPrice: number
}

// 智能找药搜索：支持内地商品名 / 通用名 / 港版名 / 病症名称实时联想
export default function SmartSearch({ drugs }: { drugs: SearchDrug[] }) {
  const router = useRouter()
  const [q, setQ] = useState('')
  const [open, setOpen] = useState(false)

  const results = useMemo(() => {
    const kw = q.trim().toLowerCase()
    if (!kw) return []
    return drugs.filter((d) => {
      const hay = [
        d.genericName,
        d.hkBrandName,
        d.mainlandBrand || '',
        d.genericNameEn || '',
        d.diseaseCategory,
      ].join(' ').toLowerCase()
      return hay.includes(kw)
    }).slice(0, 8)
  }, [q, drugs])

  const onSelect = (slug: string) => {
    setOpen(false)
    setQ('')
    router.push(`/rights/${slug}`)
  }

  return (
    <div className="relative max-w-xl mx-auto">
      <div className="flex items-center gap-2 bg-white rounded-2xl shadow-lg border border-white/40 px-4 py-3">
        <svg className="w-5 h-5 text-clinical-teal shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
          <circle cx="11" cy="11" r="8" />
          <line x1="21" y1="21" x2="16.65" y2="16.65" />
        </svg>
        <input
          value={q}
          onChange={(e) => { setQ(e.target.value); setOpen(true) }}
          onFocus={() => setOpen(true)}
          onBlur={() => setTimeout(() => setOpen(false), 150)}
          placeholder="输入内地药名（络活喜 / 立普妥 / 波立维）或病症，秒找港版对应包"
          className="flex-1 outline-none text-gray-800 placeholder:text-gray-400 text-sm bg-transparent"
        />
      </div>

      {open && q.trim() && (
        <div className="absolute z-20 mt-2 w-full bg-white rounded-xl shadow-xl border border-gray-100 overflow-hidden">
          {results.length === 0 ? (
            <p className="px-4 py-3 text-sm text-gray-400">未找到匹配药品，请尝试通用名或病症名称</p>
          ) : (
            results.map((d) => (
              <button
                key={d.slug}
                onMouseDown={() => onSelect(d.slug)}
                className="w-full flex items-center justify-between px-4 py-3 hover:bg-[#F6F8FA] text-left transition-colors"
              >
                <div className="flex items-center gap-3">
                  <span className={`text-[10px] font-bold px-2 py-0.5 rounded ${d.isOriginator ? 'bg-clinical-teal text-white' : 'border border-clinical-navy text-clinical-navy'}`}>
                    {d.isOriginator ? '原研' : '品牌仿制'}
                  </span>
                  <div>
                    <p className="text-sm font-semibold text-clinical-navy">
                      {d.hkBrandName}
                      {d.mainlandBrand && <span className="text-gray-400 font-normal ml-1.5">内地：{d.mainlandBrand}</span>}
                    </p>
                    <p className="text-xs text-gray-500">{d.genericName} · {d.diseaseCategory}</p>
                  </div>
                </div>
                <span className="text-xs text-clinical-teal font-semibold whitespace-nowrap">RMB {d.minPrice} 起</span>
              </button>
            ))
          )}
        </div>
      )}
    </div>
  )
}
