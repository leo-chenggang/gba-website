'use client'

import { useEffect, useRef, useState } from 'react'
import { Search, X } from 'lucide-react'

export interface FilterOption {
  label: string
  value: string
}

export interface FilterValues {
  keyword: string
  status: string
  category: string
  startDate: string
  endDate: string
}

export interface FilterBarProps {
  onFilter: (filters: FilterValues) => void
  initialFilters?: Partial<FilterValues>
  /** 關鍵字防抖毫秒數，預設 300 */
  debounceMs?: number
  statusOptions?: FilterOption[]
  categoryOptions?: FilterOption[]
}

const DEFAULT_STATUS_OPTIONS: FilterOption[] = [
  { label: '全部狀態', value: '' },
  { label: '啟用', value: 'active' },
  { label: '停用', value: 'inactive' },
  { label: '草稿', value: 'draft' },
]

const inputClass =
  'h-10 rounded-lg border border-gray-300 bg-white px-3 text-sm text-gray-700 outline-none transition-colors focus:border-brand-gold focus:ring-2 focus:ring-brand-gold/30'

export function FilterBar({
  onFilter,
  initialFilters = {},
  debounceMs = 300,
  statusOptions = DEFAULT_STATUS_OPTIONS,
  categoryOptions = [],
}: FilterBarProps) {
  const [keyword, setKeyword] = useState(initialFilters.keyword ?? '')
  const [status, setStatus] = useState(initialFilters.status ?? '')
  const [category, setCategory] = useState(initialFilters.category ?? '')
  const [startDate, setStartDate] = useState(initialFilters.startDate ?? '')
  const [endDate, setEndDate] = useState(initialFilters.endDate ?? '')

  const onFilterRef = useRef(onFilter)
  useEffect(() => {
    onFilterRef.current = onFilter
  }, [onFilter])

  const buildFilters = (overrides: Partial<FilterValues> = {}): FilterValues => ({
    keyword,
    status,
    category,
    startDate,
    endDate,
    ...overrides,
  })

  // 關鍵字防抖：僅在 keyword 變化後延遲觸發
  useEffect(() => {
    const timer = setTimeout(() => {
      onFilterRef.current(buildFilters())
    }, debounceMs)
    return () => clearTimeout(timer)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [keyword, debounceMs])

  const handleStatusChange = (value: string) => {
    setStatus(value)
    onFilterRef.current(buildFilters({ status: value }))
  }

  const handleCategoryChange = (value: string) => {
    setCategory(value)
    onFilterRef.current(buildFilters({ category: value }))
  }

  const handleStartDateChange = (value: string) => {
    setStartDate(value)
    onFilterRef.current(buildFilters({ startDate: value }))
  }

  const handleEndDateChange = (value: string) => {
    setEndDate(value)
    onFilterRef.current(buildFilters({ endDate: value }))
  }

  const handleReset = () => {
    setKeyword('')
    setStatus('')
    setCategory('')
    setStartDate('')
    setEndDate('')
    onFilterRef.current({ keyword: '', status: '', category: '', startDate: '', endDate: '' })
  }

  return (
    <div className="flex flex-wrap items-center gap-3 rounded-xl border border-gray-200 bg-white p-4">
      {/* 關鍵字搜尋 */}
      <div className="relative">
        <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
        <input
          type="text"
          value={keyword}
          onChange={(e) => setKeyword(e.target.value)}
          placeholder="搜尋關鍵字…"
          aria-label="關鍵字搜尋"
          className={`${inputClass} pl-9`}
        />
      </div>

      {/* 狀態下拉 */}
      <select
        value={status}
        onChange={(e) => handleStatusChange(e.target.value)}
        aria-label="狀態篩選"
        className={inputClass}
      >
        {statusOptions.map((o) => (
          <option key={o.value} value={o.value}>
            {o.label}
          </option>
        ))}
      </select>

      {/* 分類下拉（僅在提供選項時顯示） */}
      {categoryOptions.length > 0 && (
        <select
          value={category}
          onChange={(e) => handleCategoryChange(e.target.value)}
          aria-label="分類篩選"
          className={inputClass}
        >
          {categoryOptions.map((o) => (
            <option key={o.value} value={o.value}>
              {o.label}
            </option>
          ))}
        </select>
      )}

      {/* 日期範圍 */}
      <div className="flex items-center gap-2">
        <input
          type="date"
          value={startDate}
          onChange={(e) => handleStartDateChange(e.target.value)}
          aria-label="開始日期"
          className={inputClass}
        />
        <span className="text-sm text-gray-400">至</span>
        <input
          type="date"
          value={endDate}
          onChange={(e) => handleEndDateChange(e.target.value)}
          aria-label="結束日期"
          className={inputClass}
        />
      </div>

      {/* 清除篩選 */}
      <button
        onClick={handleReset}
        className="flex h-10 items-center gap-1.5 rounded-lg border border-gray-300 px-3 text-sm text-gray-600 transition-colors hover:bg-gray-50"
      >
        <X className="h-4 w-4" />
        清除篩選
      </button>
    </div>
  )
}

export default FilterBar
