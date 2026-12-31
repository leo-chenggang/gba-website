'use client'

import { useEffect, useRef, useState } from 'react'
import type { ReactNode } from 'react'

export interface DataTableColumn<T> {
  /** 資料欄位名稱（用於從 row 取值） */
  key: string
  /** 表頭文字 */
  header: ReactNode
  /** 自訂渲染函式，若不提供則直接顯示欄位值 */
  render?: (row: T) => ReactNode
  /** 欄位對齊 */
  align?: 'left' | 'center' | 'right'
}

export interface DataTableProps<T> {
  columns: DataTableColumn<T>[]
  data: T[]
  loading?: boolean
  emptyText?: string
  selectable?: boolean
  /** 受控的已選 row key 清單 */
  selectedKeys?: string[]
  onSelectChange?: (keys: string[]) => void
  /** 取得 row 的唯一 key，預設取第一個欄位值 */
  rowKey?: (row: T) => string
}

const SKELETON_ROWS = 5

export function DataTable<T>({
  columns,
  data,
  loading = false,
  emptyText = '暫無資料',
  selectable = false,
  selectedKeys,
  onSelectChange,
  rowKey,
}: DataTableProps<T>) {
  const [internalKeys, setInternalKeys] = useState<string[]>([])
  const isControlled = selectedKeys !== undefined
  const currentKeys = isControlled ? selectedKeys : internalKeys

  const selectAllRef = useRef<HTMLInputElement>(null)

  const getRowKey = (row: T, index: number): string => {
    if (rowKey) return rowKey(row)
    const firstKey = columns[0]?.key
    if (firstKey) {
      const v = (row as Record<string, unknown>)[firstKey]
      if (typeof v === 'string' || typeof v === 'number') return String(v)
    }
    return String(index)
  }

  const rowKeys = data.map(getRowKey)
  const allSelected = data.length > 0 && rowKeys.every((k) => currentKeys.includes(k))
  const someSelected = rowKeys.some((k) => currentKeys.includes(k))

  useEffect(() => {
    if (selectAllRef.current) {
      selectAllRef.current.indeterminate = someSelected && !allSelected
    }
  }, [someSelected, allSelected])

  const emitChange = (next: string[]) => {
    if (!isControlled) setInternalKeys(next)
    onSelectChange?.(next)
  }

  const toggleRow = (key: string) => {
    const next = currentKeys.includes(key)
      ? currentKeys.filter((k) => k !== key)
      : [...currentKeys, key]
    emitChange(next)
  }

  const toggleAll = () => {
    if (allSelected) {
      emitChange(currentKeys.filter((k) => !rowKeys.includes(k)))
    } else {
      emitChange([...new Set([...currentKeys, ...rowKeys])])
    }
  }

  const getCellValue = (row: T, key: string): ReactNode => {
    const v = (row as Record<string, unknown>)[key]
    if (v === null || v === undefined) return '—'
    return String(v)
  }

  const alignClass = (align?: 'left' | 'center' | 'right') =>
    align === 'center' ? 'text-center' : align === 'right' ? 'text-right' : 'text-left'

  if (loading) {
    return (
      <div
        className="overflow-hidden rounded-xl border border-gray-200 bg-white"
        aria-busy="true"
        aria-label="資料載入中"
      >
        <table className="w-full text-left text-sm">
          <thead className="bg-brand-navy text-white">
            <tr>
              {selectable && <th className="w-10 px-3 py-3" />}
              {columns.map((c) => (
                <th key={c.key} className="px-4 py-3 font-medium whitespace-nowrap">
                  {c.header}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {Array.from({ length: SKELETON_ROWS }).map((_, r) => (
              <tr key={r} className="border-t border-gray-100">
                {selectable && (
                  <td className="px-3 py-3">
                    <div className="h-4 w-4 animate-pulse rounded bg-gray-200" />
                  </td>
                )}
                {columns.map((c) => (
                  <td key={c.key} className="px-4 py-3">
                    <div className="h-4 w-3/4 animate-pulse rounded bg-gray-200" />
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    )
  }

  return (
    <div className="overflow-hidden rounded-xl border border-gray-200 bg-white">
      <div className="overflow-x-auto">
        <table className="w-full text-left text-sm" role="table">
          <thead className="bg-brand-navy text-white">
            <tr>
              {selectable && (
                <th className="w-10 px-3 py-3">
                  <input
                    ref={selectAllRef}
                    type="checkbox"
                    className="h-4 w-4 cursor-pointer accent-brand-gold"
                    checked={allSelected}
                    onChange={toggleAll}
                    aria-label="全選"
                  />
                </th>
              )}
              {columns.map((c) => (
                <th
                  key={c.key}
                  className={`px-4 py-3 font-medium whitespace-nowrap ${alignClass(c.align)}`}
                >
                  {c.header}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {data.length === 0 ? (
              <tr>
                <td
                  colSpan={columns.length + (selectable ? 1 : 0)}
                  className="px-4 py-12 text-center text-gray-400"
                >
                  {emptyText}
                </td>
              </tr>
            ) : (
              data.map((row, i) => {
                const key = getRowKey(row, i)
                const checked = currentKeys.includes(key)
                return (
                  <tr
                    key={key}
                    className="border-t border-gray-100 transition-colors hover:bg-gray-50"
                  >
                    {selectable && (
                      <td className="px-3 py-3">
                        <input
                          type="checkbox"
                          className="h-4 w-4 cursor-pointer accent-brand-gold"
                          checked={checked}
                          onChange={() => toggleRow(key)}
                          aria-label={`選取第 ${i + 1} 列`}
                        />
                      </td>
                    )}
                    {columns.map((c) => (
                      <td key={c.key} className={`px-4 py-3 text-gray-700 ${alignClass(c.align)}`}>
                        {c.render ? c.render(row) : getCellValue(row, c.key)}
                      </td>
                    ))}
                  </tr>
                )
              })
            )}
          </tbody>
        </table>
      </div>
    </div>
  )
}

export default DataTable
