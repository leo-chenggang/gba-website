'use client'

import { useState, useEffect, useCallback, useMemo, Suspense } from 'react'
import { useSearchParams, useRouter } from 'next/navigation'
import { Search, Pill } from 'lucide-react'
import Image from 'next/image'

interface SearchResult {
  id: string
  name: string
  price: number
  source: string
  categories: string[]
  in_stock: boolean
  type: string
  score: number
  imageUrl?: string | null
  description?: string | null
}

const POPULAR = ['膽固醇', '血壓', '糖尿病', '益生菌', '減重', '止痛', '生髮', '濕疹']

function highlight(text: string, query: string) {
  if (!query.trim()) return text
  const escaped = query.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
  const parts = text.split(new RegExp(`(${escaped})`, 'gi'))
  return parts.map((part, i) =>
    part.toLowerCase() === query.trim().toLowerCase()
      ? <mark key={i} className="bg-[var(--brand-gold)]/30 text-[var(--brand-navy)] font-semibold rounded px-0.5">{part}</mark>
      : part
  )
}

function SearchPageInner() {
  const router = useRouter()
  const params = useSearchParams()
  const q = params.get('q') || ''
  const [query, setQuery] = useState(q)
  const [results, setResults] = useState<SearchResult[]>([])
  const [loading, setLoading] = useState(false)
  const [sort, setSort] = useState<'relevance' | 'price'>('relevance')

  const search = useCallback(async (term: string) => {
    if (!term.trim()) { setResults([]); return }
    setLoading(true)
    try {
      const res = await fetch(`/api/products/search?q=${encodeURIComponent(term)}&limit=50`)
      const data = await res.json()
      setResults(data.results || [])
    } catch { setResults([]) } finally { setLoading(false) }
  }, [])

  useEffect(() => { if (q) search(q) }, [q, search])

  const submit = (e: React.FormEvent) => {
    e.preventDefault()
    router.push(`/search?q=${encodeURIComponent(query)}`)
  }

  // 分类 facet（统计结果里的分类）
  const facets = useMemo(() => {
    const map = new Map<string, number>()
    for (const r of results) for (const c of r.categories.slice(0, 3)) map.set(c, (map.get(c) || 0) + 1)
    return Array.from(map.entries()).sort((a, b) => b[1] - a[1]).slice(0, 12)
  }, [results])

  // 排序
  const sorted = useMemo(() => {
    const arr = [...results]
    if (sort === 'price') arr.sort((a, b) => (a.price || 0) - (b.price || 0))
    return arr
  }, [results, sort])

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      <h1 className="text-2xl font-bold text-[var(--brand-navy)] mb-6">產品搜尋</h1>

      {/* 搜索框 */}
      <form onSubmit={submit} className="relative max-w-2xl mb-6">
        <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
        <input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="搜尋藥品名稱、成份或症狀..."
          className="w-full pl-12 pr-4 py-3.5 rounded-xl border-2 border-gray-200 focus:border-[var(--brand-navy)] focus:ring-4 focus:ring-[var(--brand-navy)]/10 outline-none text-base placeholder-gray-400 bg-white transition-all"
        />
        <button type="submit" className="absolute right-2 top-1/2 -translate-y-1/2 px-4 py-1.5 bg-[var(--brand-navy)] text-white text-sm font-semibold rounded-lg hover:bg-brand-navy-soft">
          搜索
        </button>
      </form>

      {/* 热门词（无结果时） */}
      {!q && (
        <div className="flex flex-wrap gap-2 mb-6">
          {POPULAR.map((t) => (
            <button key={t} onClick={() => router.push(`/search?q=${encodeURIComponent(t)}`)}
              className="px-3 py-1.5 rounded-full text-sm text-[var(--brand-navy)] bg-white border border-gray-200 hover:border-[var(--brand-gold)] hover:text-[var(--brand-gold)] transition-colors">
              {t}
            </button>
          ))}
        </div>
      )}

      {q && (
        <>
          {/* 结果计数 + 排序 */}
          <div className="flex items-center justify-between mb-4 flex-wrap gap-3">
            <p className="text-sm text-gray-500">
              {loading ? '搜尋中...' : <>找到 <span className="font-bold text-[var(--brand-navy)]">{results.length}</span> 個結果</>}
            </p>
            <div className="flex items-center gap-2">
              <span className="text-xs text-gray-400">排序：</span>
              <button onClick={() => setSort('relevance')}
                className={`px-3 py-1.5 rounded-lg text-xs font-medium ${sort === 'relevance' ? 'bg-[var(--brand-navy)] text-white' : 'bg-white text-gray-600 border border-gray-200'}`}>
                相關性
              </button>
              <button onClick={() => setSort('price')}
                className={`px-3 py-1.5 rounded-lg text-xs font-medium ${sort === 'price' ? 'bg-[var(--brand-navy)] text-white' : 'bg-white text-gray-600 border border-gray-200'}`}>
                價格
              </button>
            </div>
          </div>

          {/* 分类 facet */}
          {facets.length > 0 && (
            <div className="flex flex-wrap gap-2 mb-6">
              {facets.map(([cat, count]) => (
                <span key={cat} className="px-3 py-1 rounded-full text-xs bg-gray-50 text-gray-600 border border-gray-100">
                  {cat} <span className="text-gray-400">({count})</span>
                </span>
              ))}
            </div>
          )}

          {/* 结果列表 */}
          {sorted.length === 0 ? (
            <div className="text-center py-16">
              <p className="text-gray-500 mb-3">找不到「{q}」的相關產品</p>
              <p className="text-xs text-gray-400 mb-2">試試以下熱門搜索：</p>
              <div className="flex flex-wrap justify-center gap-2">
                {POPULAR.map((t) => (
                  <button key={t} onClick={() => router.push(`/search?q=${encodeURIComponent(t)}`)}
                    className="px-3 py-1 rounded-full text-xs text-[var(--brand-navy)] bg-white border border-gray-200 hover:border-[var(--brand-gold)] transition-colors">
                    {t}
                  </button>
                ))}
              </div>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {sorted.map((r) => (
                <div key={r.id} className="bg-white rounded-xl border border-gray-100 shadow-sm hover:shadow-md transition-shadow p-4 flex gap-3">
                  <div className="w-14 h-14 rounded-lg bg-gray-50 flex items-center justify-center shrink-0 overflow-hidden">
                    {r.imageUrl ? (
                      <Image src={r.imageUrl} alt={r.name} width={56} height={56} className="object-contain" />
                    ) : (
                      <Pill className="w-5 h-5 text-gray-300" />
                    )}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="font-semibold text-gray-800 text-sm leading-snug">{highlight(r.name, q)}</p>
                    {r.description && <p className="text-xs text-gray-500 truncate mt-0.5">{r.description}</p>}
                    <div className="flex flex-wrap gap-1 mt-1.5">
                      {r.categories.slice(0, 3).map((c) => (
                        <span key={c} className="text-[10px] bg-gray-100 text-gray-500 px-1.5 py-0.5 rounded">{c}</span>
                      ))}
                      <span className={`text-[10px] px-1.5 py-0.5 rounded font-medium ${r.source === 'GBALS' ? 'bg-emerald-50 text-emerald-700' : 'bg-[var(--brand-navy)]/5 text-[var(--brand-navy)]'}`}>
                        {r.source}
                      </span>
                    </div>
                  </div>
                  {r.price > 0 && <div className="text-sm font-bold text-[var(--brand-navy)] shrink-0">HK${r.price}</div>}
                </div>
              ))}
            </div>
          )}
        </>
      )}
    </div>
  )
}

export default function SearchPage() {
  return (
    <Suspense fallback={<div className="max-w-7xl mx-auto px-4 py-16 text-center text-gray-400">載入中...</div>}>
      <SearchPageInner />
    </Suspense>
  )
}
