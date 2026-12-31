'use client'

import { useState, useRef, useEffect, useCallback } from 'react'
import { Search, X, Loader2, Pill } from 'lucide-react'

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

// 热门搜索词（对齐 GoodRx Popular searches）
const POPULAR_SEARCHES = ['膽固醇', '血壓', '糖尿病', '益生菌', '減重', '止痛', '生髮', '濕疹']

// 关键词高亮（对齐 Algolia 高亮）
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

export default function ProductSearch() {
  const [query, setQuery] = useState('')
  const [results, setResults] = useState<SearchResult[]>([])
  const [loading, setLoading] = useState(false)
  const [open, setOpen] = useState(false)
  const [selectedIdx, setSelectedIdx] = useState(-1)
  const inputRef = useRef<HTMLInputElement>(null)
  const containerRef = useRef<HTMLDivElement>(null)

  const search = useCallback(async (q: string) => {
    if (q.length < 1) {
      setResults([])
      setOpen(false)
      return
    }
    setLoading(true)
    try {
      const res = await fetch(`/api/products/search?q=${encodeURIComponent(q)}&limit=10`)
      const data = await res.json()
      setResults(data.results || [])
      setOpen(true)
      setSelectedIdx(-1)
    } catch {
      setResults([])
    } finally {
      setLoading(false)
    }
  }, [])

  // Debounce search
  useEffect(() => {
    const timer = setTimeout(() => search(query), 150)
    return () => clearTimeout(timer)
  }, [query, search])

  // Close on click outside
  useEffect(() => {
    const handleClick = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setOpen(false)
      }
    }
    document.addEventListener('mousedown', handleClick)
    return () => document.removeEventListener('mousedown', handleClick)
  }, [])

  // Keyboard navigation
  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (!open || results.length === 0) return
    if (e.key === 'ArrowDown') {
      e.preventDefault()
      setSelectedIdx((prev) => Math.min(prev + 1, results.length - 1))
    } else if (e.key === 'ArrowUp') {
      e.preventDefault()
      setSelectedIdx((prev) => Math.max(prev - 1, -1))
    } else if (e.key === 'Enter' && selectedIdx >= 0) {
      setOpen(false)
    } else if (e.key === 'Escape') {
      setOpen(false)
      inputRef.current?.blur()
    }
  }

  return (
    <section className="py-12 bg-gradient-to-b from-[var(--brand-navy)]/5 to-white">
      <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-6">
          <h3 className="text-2xl font-bold text-[var(--brand-navy)] mb-1">產品搜尋</h3>
          <p className="text-sm text-gray-500">輸入藥品名稱、成份或症狀，快速找到所需產品</p>
        </div>

        <div ref={containerRef} className="relative">
          <div className="relative">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
            <input
              ref={inputRef}
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              onKeyDown={handleKeyDown}
              onFocus={() => query.length >= 1 && results.length > 0 && setOpen(true)}
              placeholder="搜尋產品，例如：膽固醇、益生菌、Panadol..."
              className="w-full pl-12 pr-12 py-4 rounded-xl border-2 border-gray-200 focus:border-brand-blue focus:ring-4 focus:ring-brand-blue/10 outline-none text-gray-800 placeholder-gray-400 bg-white shadow-sm transition-all text-lg"
            />
            {query && (
              <button
                onClick={() => { setQuery(''); setResults([]); setOpen(false); inputRef.current?.focus() }}
                className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
              >
                {loading ? <Loader2 className="w-5 h-5 animate-spin" /> : <X className="w-5 h-5" />}
              </button>
            )}
          </div>

          {/* 热门搜索词（query 为空时显示） */}
          {!query && (
            <div className="mt-3 flex flex-wrap items-center justify-center gap-2">
              <span className="text-xs text-gray-400">热门搜索：</span>
              {POPULAR_SEARCHES.map((term) => (
                <button
                  key={term}
                  onClick={() => { setQuery(term); inputRef.current?.focus() }}
                  className="px-3 py-1 rounded-full text-xs text-[var(--brand-navy)] bg-white border border-gray-200 hover:border-[var(--brand-gold)] hover:text-[var(--brand-gold)] transition-colors"
                >
                  {term}
                </button>
              ))}
            </div>
          )}

          {/* Results dropdown */}
          {open && (
            <div className="absolute top-full left-0 right-0 mt-2 bg-white rounded-xl shadow-xl border border-gray-200 max-h-96 overflow-y-auto z-50">
              {results.length === 0 ? (
                <div className="px-4 py-8 text-center">
                  {query.length >= 1 ? (
                    <>
                      <p className="text-gray-500 mb-3">找不到「<span className="font-semibold text-gray-700">{query}</span>」的相關產品</p>
                      <p className="text-xs text-gray-400 mb-2">試試以下熱門搜索：</p>
                      <div className="flex flex-wrap justify-center gap-2">
                        {POPULAR_SEARCHES.map((term) => (
                          <button
                            key={term}
                            onClick={() => { setQuery(term); inputRef.current?.focus() }}
                            className="px-3 py-1 rounded-full text-xs text-[var(--brand-navy)] bg-white border border-gray-200 hover:border-[var(--brand-gold)] hover:text-[var(--brand-gold)] transition-colors"
                          >
                            {term}
                          </button>
                        ))}
                      </div>
                    </>
                  ) : (
                    '請輸入搜尋關鍵字'
                  )}
                </div>
              ) : (
                <div>
                  <div className="px-4 py-2 text-xs text-gray-400 bg-gray-50 border-b">
                    找到 {results.length} 個結果
                  </div>
                  {results.map((r, idx) => (
                    <div
                      key={r.id}
                      className={`px-4 py-3 border-b border-gray-50 last:border-b-0 cursor-pointer transition-colors ${
                        idx === selectedIdx ? 'bg-brand-blue/5' : 'hover:bg-gray-50'
                      }`}
                      onMouseEnter={() => setSelectedIdx(idx)}
                      onClick={() => setOpen(false)}
                    >
                      <div className="flex items-start gap-3">
                        {r.imageUrl ? (
                          <img src={r.imageUrl} alt={r.name} className="w-10 h-10 rounded-lg object-contain bg-gray-50 shrink-0" />
                        ) : (
                          <div className="w-10 h-10 rounded-lg bg-gray-50 flex items-center justify-center shrink-0">
                            <Pill className="w-4 h-4 text-gray-300" />
                          </div>
                        )}
                        <div className="flex-1 min-w-0">
                          <div className="text-sm font-semibold text-gray-800 truncate">{highlight(r.name, query)}</div>
                          {r.description && (
                            <div className="text-xs text-gray-500 truncate mt-0.5">{highlight(r.description, query)}</div>
                          )}
                          <div className="flex flex-wrap gap-1 mt-1">
                            {r.categories.slice(0, 3).map((cat) => (
                              <span key={cat} className="text-[10px] bg-gray-100 text-gray-500 px-1.5 py-0.5 rounded">
                                {cat}
                              </span>
                            ))}
                            <span className={`text-[10px] px-1.5 py-0.5 rounded font-medium ${
                              r.source === 'GBALS' ? 'bg-emerald-50 text-emerald-700' : 'bg-[var(--brand-navy)]/5 text-[var(--brand-navy)]'
                            }`}>
                              {r.source}
                            </span>
                          </div>
                        </div>
                        {r.price > 0 && (
                          <div className="text-sm font-bold text-[var(--brand-navy)] shrink-0">HK${r.price}</div>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </section>
  )
}
