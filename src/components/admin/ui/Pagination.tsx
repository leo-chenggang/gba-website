'use client'

import { ChevronLeft, ChevronRight } from 'lucide-react'

export interface PaginationProps {
  /** 目前頁碼（1 起算） */
  page: number
  /** 每頁筆數 */
  pageSize: number
  /** 總筆數 */
  total: number
  onPageChange: (page: number) => void
  onPageSizeChange: (pageSize: number) => void
  /** 每頁筆數選項，預設 [20, 50, 100] */
  pageSizeOptions?: number[]
}

const DEFAULT_PAGE_SIZES = [20, 50, 100]

function buildPageNumbers(current: number, totalPages: number): (number | '...')[] {
  if (totalPages <= 7) {
    return Array.from({ length: totalPages }, (_, i) => i + 1)
  }
  const pages: (number | '...')[] = [1]
  const start = Math.max(2, current - 1)
  const end = Math.min(totalPages - 1, current + 1)
  if (start > 2) pages.push('...')
  for (let p = start; p <= end; p += 1) pages.push(p)
  if (end < totalPages - 1) pages.push('...')
  pages.push(totalPages)
  return pages
}

export function Pagination({
  page,
  pageSize,
  total,
  onPageChange,
  onPageSizeChange,
  pageSizeOptions = DEFAULT_PAGE_SIZES,
}: PaginationProps) {
  const totalPages = Math.max(1, Math.ceil(total / pageSize))
  const current = Math.min(Math.max(1, page), totalPages)
  const from = total === 0 ? 0 : (current - 1) * pageSize + 1
  const to = Math.min(current * pageSize, total)

  const pageNumbers = buildPageNumbers(current, totalPages)

  const navBtnClass =
    'flex h-8 w-8 items-center justify-center rounded-lg border border-gray-300 text-gray-600 transition-colors hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-40'

  return (
    <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-gray-200 bg-white px-4 py-3">
      {/* 總數展示 */}
      <div className="text-sm text-gray-500" aria-live="polite">
        共{' '}
        <span className="font-semibold text-brand-navy">{total}</span>{' '}
        筆資料
        {total > 0 && (
          <span className="ml-2 text-gray-400">
            顯示第 {from}–{to} 筆
          </span>
        )}
      </div>

      <div className="flex flex-wrap items-center gap-3">
        {/* 每頁筆數切換 */}
        <div className="flex items-center gap-2">
          <label htmlFor="page-size" className="text-sm text-gray-500">
            每頁
          </label>
          <select
            id="page-size"
            value={pageSize}
            onChange={(e) => onPageSizeChange(Number(e.target.value))}
            aria-label="每頁筆數"
            className="h-8 rounded-lg border border-gray-300 bg-white px-2 text-sm text-gray-700 outline-none focus:border-brand-gold"
          >
            {pageSizeOptions.map((size) => (
              <option key={size} value={size}>
                {size}
              </option>
            ))}
          </select>
          <span className="text-sm text-gray-500">筆</span>
        </div>

        {/* 頁碼導航 */}
        <nav className="flex items-center gap-1" aria-label="分頁導航">
          <button
            onClick={() => onPageChange(current - 1)}
            disabled={current <= 1}
            aria-label="上一頁"
            className={navBtnClass}
          >
            <ChevronLeft className="h-4 w-4" />
          </button>

          {pageNumbers.map((p, i) =>
            p === '...' ? (
              <span key={`ellipsis-${i}`} className="px-1 text-sm text-gray-400">
                …
              </span>
            ) : (
              <button
                key={p}
                onClick={() => onPageChange(p)}
                aria-current={p === current ? 'page' : undefined}
                className={`h-8 min-w-[2rem] rounded-lg px-2 text-sm transition-colors ${
                  p === current
                    ? 'bg-brand-navy text-white'
                    : 'text-gray-600 hover:bg-gray-50'
                }`}
              >
                {p}
              </button>
            ),
          )}

          <button
            onClick={() => onPageChange(current + 1)}
            disabled={current >= totalPages}
            aria-label="下一頁"
            className={navBtnClass}
          >
            <ChevronRight className="h-4 w-4" />
          </button>
        </nav>
      </div>
    </div>
  )
}

export default Pagination
