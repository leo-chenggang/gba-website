'use client'

import { useMemo } from 'react'

interface AuditDiffViewerProps {
  /** 變更前 JSON 字串，可為 null */
  before: string | null
  /** 變更後 JSON 字串，可為 null */
  after: string | null
}

type DiffStatus = 'added' | 'removed' | 'changed' | 'unchanged'

interface DiffEntry {
  key: string
  before: string
  after: string
  status: DiffStatus
}

type ParseResult =
  | { ok: true; value: unknown }
  | { ok: false; error: string }

function flatten(value: unknown, prefix: string, out: Map<string, string>): void {
  if (value === null) {
    out.set(prefix, 'null')
    return
  }
  if (typeof value !== 'object') {
    out.set(prefix, JSON.stringify(value))
    return
  }
  if (Array.isArray(value)) {
    if (value.length === 0) {
      out.set(prefix, '[]')
      return
    }
    value.forEach((item, index) => flatten(item, `${prefix}[${index}]`, out))
    return
  }
  const keys = Object.keys(value as Record<string, unknown>)
  if (keys.length === 0) {
    out.set(prefix, '{}')
    return
  }
  for (const key of keys) {
    flatten((value as Record<string, unknown>)[key], `${prefix}.${key}`, out)
  }
}

function parseJson(raw: string | null): ParseResult {
  if (raw === null || raw.trim() === '') return { ok: true, value: null }
  try {
    return { ok: true, value: JSON.parse(raw) }
  } catch (err) {
    return { ok: false, error: err instanceof Error ? err.message : String(err) }
  }
}

function buildEntries(before: string | null, after: string | null): {
  entries: DiffEntry[]
  errors: string[]
} {
  const errors: string[] = []
  const beforeParsed = parseJson(before)
  const afterParsed = parseJson(after)

  if (!beforeParsed.ok) errors.push(`變更前 JSON 解析失敗：${beforeParsed.error}`)
  if (!afterParsed.ok) errors.push(`變更後 JSON 解析失敗：${afterParsed.error}`)

  // 任一側解析失敗時，回退為純文字對比
  if (!beforeParsed.ok || !afterParsed.ok) {
    const b = before ?? ''
    const a = after ?? ''
    if (b === a) return { entries: [], errors }
    return {
      entries: [
        {
          key: '（內容）',
          before: b,
          after: a,
          status: b === '' ? 'added' : a === '' ? 'removed' : 'changed',
        },
      ],
      errors,
    }
  }

  const beforeMap = new Map<string, string>()
  const afterMap = new Map<string, string>()
  flatten(beforeParsed.value, '$', beforeMap)
  flatten(afterParsed.value, '$', afterMap)

  const keys = Array.from(new Set([...beforeMap.keys(), ...afterMap.keys()])).sort()

  const entries: DiffEntry[] = keys.map((key) => {
    const hasBefore = beforeMap.has(key)
    const hasAfter = afterMap.has(key)
    const beforeValue = beforeMap.get(key) ?? ''
    const afterValue = afterMap.get(key) ?? ''

    let status: DiffStatus
    if (!hasBefore) status = 'added'
    else if (!hasAfter) status = 'removed'
    else if (beforeValue === afterValue) status = 'unchanged'
    else status = 'changed'

    return { key, before: beforeValue, after: afterValue, status }
  })

  return { entries, errors }
}

function displayKey(key: string): string {
  if (key === '$') return '（根）'
  if (key.startsWith('$.')) return key.slice(2)
  if (key.startsWith('$[')) return key.slice(1)
  return key
}

const statusStyles: Record<
  DiffStatus,
  { before: string; after: string; badge: string; badgeClass: string }
> = {
  added: {
    before: 'bg-gray-50 text-gray-300',
    after: 'bg-emerald-50 text-emerald-700',
    badge: '+',
    badgeClass: 'bg-emerald-100 text-emerald-700',
  },
  removed: {
    before: 'bg-red-50 text-red-700',
    after: 'bg-gray-50 text-gray-300',
    badge: '-',
    badgeClass: 'bg-red-100 text-red-700',
  },
  changed: {
    before: 'bg-amber-50 text-amber-800',
    after: 'bg-amber-50 text-amber-800',
    badge: '±',
    badgeClass: 'bg-amber-100 text-amber-800',
  },
  unchanged: {
    before: 'bg-white text-gray-600',
    after: 'bg-white text-gray-600',
    badge: '',
    badgeClass: '',
  },
}

export function AuditDiffViewer({ before, after }: AuditDiffViewerProps) {
  const { entries, errors } = useMemo(() => buildEntries(before, after), [before, after])

  if (errors.length > 0 && entries.length === 0) {
    return (
      <div className="rounded-lg border border-amber-200 bg-amber-50 p-4 text-sm text-amber-800">
        <p className="font-medium">無法比對</p>
        <ul className="mt-1 list-inside list-disc">
          {errors.map((err) => (
            <li key={err}>{err}</li>
          ))}
        </ul>
      </div>
    )
  }

  if (entries.length === 0) {
    return <p className="text-sm text-gray-400">無資料可顯示</p>
  }

  return (
    <div className="overflow-hidden rounded-lg border border-gray-200">
      <div className="flex border-b border-gray-200 bg-brand-navy text-xs font-medium text-white">
        <div className="w-40 flex-none border-r border-white/10 px-3 py-2">欄位</div>
        <div className="flex-1 border-r border-white/10 px-3 py-2">變更前</div>
        <div className="flex-1 px-3 py-2">變更後</div>
      </div>
      {errors.length > 0 && (
        <div className="border-b border-gray-200 bg-amber-50 px-3 py-2 text-xs text-amber-800">
          {errors.join('；')}
        </div>
      )}
      <div className="max-h-96 overflow-auto">
        {entries.map((entry) => {
          const style = statusStyles[entry.status]
          return (
            <div key={entry.key} className="flex border-b border-gray-100 text-xs last:border-b-0">
              <div className="w-40 flex-none break-all border-r border-gray-100 px-3 py-2 font-mono text-gray-500">
                {style.badge && (
                  <span className={`mr-1 inline-flex h-4 w-4 items-center justify-center rounded text-[10px] font-bold ${style.badgeClass}`}>
                    {style.badge}
                  </span>
                )}
                {displayKey(entry.key)}
              </div>
              <div className={`flex-1 whitespace-pre-wrap break-all border-r border-gray-100 px-3 py-2 font-mono ${style.before}`}>
                {entry.status === 'added' ? '—' : entry.before}
              </div>
              <div className={`flex-1 whitespace-pre-wrap break-all px-3 py-2 font-mono ${style.after}`}>
                {entry.status === 'removed' ? '—' : entry.after}
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}
