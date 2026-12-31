'use client'

import { useEffect, useState, useCallback } from 'react'

interface ContentBlock {
  id: string
  key: string
  module: string
  label: string
  contentType: string
  status: string
  isLocked: boolean
  requiresSuperAdmin: boolean
  version: number
  publishedAt: string | null
  updatedAt: string
}

interface ContentDetail extends ContentBlock {
  draftValue: string
  publishedValue: string | null
  description: string | null
  allowedPlaceholders: string[]
  requiredPlaceholders: string[]
}

interface Revision {
  id: string
  version: number
  value: string
  changeType: string
  note: string | null
  createdBy: string
  createdAt: string
}

const MODULES = [
  'global',
  'home',
  'about',
  'services',
  'faq',
  'contact',
  'ai',
  'cny2027',
  'festival',
  'bundle',
  'ddi',
  'gate',
  'cobrand',
  'export',
]

const STATUS_BADGE: Record<string, string> = {
  PUBLISHED: 'bg-green-100 text-green-800',
  MODIFIED: 'bg-amber-100 text-amber-800',
  DRAFT: 'bg-gray-100 text-gray-700',
  ARCHIVED: 'bg-gray-200 text-gray-500',
}

export default function ContentAdminPage() {
  const [rows, setRows] = useState<ContentBlock[]>([])
  const [total, setTotal] = useState(0)
  const [module, setModule] = useState('')
  const [q, setQ] = useState('')
  const [status, setStatus] = useState('')
  const [selected, setSelected] = useState<ContentDetail | null>(null)
  const [draft, setDraft] = useState('')
  const [revisions, setRevisions] = useState<Revision[]>([])
  const [note, setNote] = useState('')
  const [busy, setBusy] = useState(false)
  const [msg, setMsg] = useState<{ type: 'ok' | 'err'; text: string } | null>(null)

  const loadList = useCallback(async () => {
    const sp = new URLSearchParams()
    if (module) sp.set('module', module)
    if (q) sp.set('q', q)
    if (status) sp.set('status', status)
    const r = await fetch(`/api/admin/content?${sp.toString()}`)
    const d = await r.json()
    if (d?.data) {
      setRows(d.data.rows)
      setTotal(d.data.total)
    }
  }, [module, q, status])

  useEffect(() => {
    loadList()
  }, [loadList])

  async function openDetail(key: string) {
    setMsg(null)
    const r = await fetch(`/api/admin/content/${encodeURIComponent(key)}`)
    const d = await r.json()
    if (d?.data) {
      setSelected(d.data)
      setDraft(d.data.draftValue)
      const rr = await fetch(`/api/admin/content/${encodeURIComponent(key)}/revisions`)
      const dd = await rr.json()
      setRevisions(dd?.data?.revisions ?? [])
    }
  }

  async function saveDraft() {
    if (!selected) return
    setBusy(true)
    setMsg(null)
    const r = await fetch(`/api/admin/content/${encodeURIComponent(selected.key)}/draft`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ draftValue: draft, expectedVersion: selected.version, note }),
    })
    const d = await r.json()
    setBusy(false)
    if (r.ok) {
      setMsg({ type: 'ok', text: `草稿已保存（v${d.data.version}）` })
      openDetail(selected.key)
      loadList()
    } else {
      setMsg({ type: 'err', text: d?.error?.message ?? '保存失败' })
    }
  }

  async function publish() {
    if (!selected) return
    setBusy(true)
    setMsg(null)
    const r = await fetch(`/api/admin/content/${encodeURIComponent(selected.key)}/publish`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ expectedVersion: selected.version, note }),
    })
    const d = await r.json()
    setBusy(false)
    if (r.ok) {
      setMsg({ type: 'ok', text: `已发布（v${d.data.version}）` })
      openDetail(selected.key)
      loadList()
    } else {
      setMsg({ type: 'err', text: d?.error?.message ?? '发布失败' })
    }
  }

  async function rollback(rev: Revision) {
    if (!selected) return
    const reason = window.prompt('请输入回滚原因（必填）：')
    if (!reason) return
    setBusy(true)
    setMsg(null)
    const r = await fetch(`/api/admin/content/${encodeURIComponent(selected.key)}/rollback`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ revisionId: rev.id, expectedVersion: selected.version, note: reason }),
    })
    const d = await r.json()
    setBusy(false)
    if (r.ok) {
      setMsg({ type: 'ok', text: `已回滚至 v${rev.version}` })
      openDetail(selected.key)
      loadList()
    } else {
      setMsg({ type: 'err', text: d?.error?.message ?? '回滚失败' })
    }
  }

  return (
    <div className="flex h-[calc(100vh-64px)] gap-4 p-4">
      {/* 左：列表 */}
      <div className="flex w-1/3 min-w-[320px] flex-col gap-3 rounded-xl border border-gray-200 bg-white p-4">
        <h1 className="text-lg font-semibold">全站文案 CMS</h1>
        <div className="flex flex-wrap gap-2">
          <select
            value={module}
            onChange={(e) => setModule(e.target.value)}
            className="rounded-md border border-gray-300 px-2 py-1 text-sm"
          >
            <option value="">全部模块</option>
            {MODULES.map((m) => (
              <option key={m} value={m}>
                {m}
              </option>
            ))}
          </select>
          <select
            value={status}
            onChange={(e) => setStatus(e.target.value)}
            className="rounded-md border border-gray-300 px-2 py-1 text-sm"
          >
            <option value="">全部状态</option>
            <option value="PUBLISHED">已发布</option>
            <option value="MODIFIED">有草稿</option>
            <option value="DRAFT">草稿</option>
          </select>
        </div>
        <input
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder="搜索 key / 名称 / 正文"
          className="rounded-md border border-gray-300 px-3 py-1.5 text-sm"
        />
        <div className="text-xs text-gray-500">共 {total} 条</div>
        <div className="flex-1 overflow-y-auto">
          {rows.map((r) => (
            <button
              key={r.key}
              onClick={() => openDetail(r.key)}
              className={`mb-1 flex w-full items-center justify-between rounded-md px-3 py-2 text-left text-sm hover:bg-gray-50 ${
                selected?.key === r.key ? 'bg-blue-50 ring-1 ring-blue-200' : ''
              }`}
            >
              <span className="truncate font-mono text-xs">{r.key}</span>
              <span className={`ml-2 shrink-0 rounded px-1.5 py-0.5 text-[10px] ${STATUS_BADGE[r.status] ?? ''}`}>
                {r.status}
              </span>
            </button>
          ))}
        </div>
      </div>

      {/* 右：编辑器 */}
      <div className="flex flex-1 flex-col gap-3 rounded-xl border border-gray-200 bg-white p-4">
        {!selected ? (
          <div className="flex flex-1 items-center justify-center text-gray-400">
            从左侧选择一条文案进行编辑
          </div>
        ) : (
          <>
            <div className="flex items-center justify-between">
              <div>
                <div className="font-mono text-sm font-semibold">{selected.key}</div>
                <div className="text-xs text-gray-500">
                  {selected.module} · {selected.contentType} · v{selected.version}
                  {selected.requiresSuperAdmin && <span className="ml-2 text-red-600">高危(仅超管)</span>}
                  {selected.isLocked && <span className="ml-2 text-amber-600">已锁定</span>}
                </div>
              </div>
              <div className="flex gap-2">
                <button
                  onClick={saveDraft}
                  disabled={busy}
                  className="rounded-md bg-gray-800 px-3 py-1.5 text-sm text-white disabled:opacity-50"
                >
                  保存草稿
                </button>
                <button
                  onClick={publish}
                  disabled={busy}
                  className="rounded-md bg-blue-600 px-3 py-1.5 text-sm text-white disabled:opacity-50"
                >
                  发布上线
                </button>
              </div>
            </div>

            {msg && (
              <div
                className={`rounded-md px-3 py-2 text-sm ${
                  msg.type === 'ok' ? 'bg-green-50 text-green-700' : 'bg-red-50 text-red-700'
                }`}
              >
                {msg.text}
              </div>
            )}

            {selected.allowedPlaceholders.length > 0 && (
              <div className="flex flex-wrap gap-1">
                {selected.allowedPlaceholders.map((p) => (
                  <button
                    key={p}
                    onClick={() => setDraft((v) => v + `{{${p}}}`)}
                    className="rounded-full bg-gray-100 px-2 py-0.5 font-mono text-[11px] text-gray-600 hover:bg-gray-200"
                  >
                    {`{{${p}}}`}
                  </button>
                ))}
              </div>
            )}

            <div className="grid flex-1 grid-cols-2 gap-3">
              <textarea
                value={draft}
                onChange={(e) => setDraft(e.target.value)}
                className="h-full w-full resize-none rounded-md border border-gray-300 p-3 font-mono text-sm"
              />
              <div className="h-full overflow-y-auto rounded-md border border-gray-200 bg-gray-50 p-3">
                <div className="mb-1 text-xs font-semibold text-gray-500">实时预览（当前草稿）</div>
                <div className="whitespace-pre-wrap text-sm">{draft}</div>
              </div>
            </div>

            <div className="flex items-center gap-3">
              <input
                value={note}
                onChange={(e) => setNote(e.target.value)}
                placeholder="变更备注（可选）"
                className="flex-1 rounded-md border border-gray-300 px-3 py-1.5 text-sm"
              />
            </div>

            <div className="max-h-48 overflow-y-auto rounded-md border border-gray-200">
              <div className="sticky top-0 bg-gray-50 px-3 py-1.5 text-xs font-semibold">
                历史版本（点击回滚）
              </div>
              {revisions.map((r) => (
                <div
                  key={r.id}
                  className="flex items-center justify-between border-t border-gray-100 px-3 py-1.5 text-xs"
                >
                  <span>
                    v{r.version} · {r.changeType} · {r.createdBy} ·{' '}
                    {new Date(r.createdAt).toLocaleString()}
                  </span>
                  <button
                    onClick={() => rollback(r)}
                    className="rounded bg-red-50 px-2 py-0.5 text-red-600 hover:bg-red-100"
                  >
                    回滚
                  </button>
                </div>
              ))}
            </div>
          </>
        )}
      </div>
    </div>
  )
}
