'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'

type Action = 'activate' | 'deactivate' | 'softDelete' | 'restore'
const LABEL: Record<Action, string> = {
  activate: '批量上架',
  deactivate: '批量下架',
  softDelete: '移入回收站',
  restore: '批量恢复',
}

// 多选底部浮动栏（04 §3.4 第 41 行）：批量上架/下架/移入回收站/恢复
export default function BatchActionBar({
  resourceType,
  selectedIds,
  onClear,
}: {
  resourceType: 'DrugFamily' | 'RightsSku'
  selectedIds: number[]
  onClear: () => void
}) {
  const router = useRouter()
  const [loading, setLoading] = useState(false)
  if (selectedIds.length === 0) return null

  const run = async (action: Action) => {
    const danger = action === 'softDelete' || action === 'deactivate'
    if (!window.confirm(danger ? `⚠️ 确认${LABEL[action]} ${selectedIds.length} 条？` : `确认${LABEL[action]} ${selectedIds.length} 条？`)) return
    setLoading(true)
    try {
      const res = await fetch('/api/admin/batch', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ resourceType, action, ids: selectedIds }),
      })
      if (res.ok) {
        router.refresh()
        onClear()
      } else {
        const j = await res.json().catch(() => ({}))
        alert(j.error || '批量操作失败')
      }
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="fixed bottom-4 left-1/2 z-50 -translate-x-1/2 flex items-center gap-2 rounded-lg bg-slate-900 px-4 py-3 text-sm text-white shadow-xl">
      <span className="mr-2 text-slate-300">已选 {selectedIds.length} 条</span>
      <button disabled={loading} onClick={() => run('activate')} className="rounded bg-emerald-600 px-3 py-1 hover:bg-emerald-500 disabled:opacity-50">上架</button>
      <button disabled={loading} onClick={() => run('deactivate')} className="rounded bg-amber-600 px-3 py-1 hover:bg-amber-500 disabled:opacity-50">下架</button>
      <button disabled={loading} onClick={() => run('softDelete')} className="rounded bg-red-600 px-3 py-1 hover:bg-red-500 disabled:opacity-50">移入回收站</button>
      <button disabled={loading} onClick={() => run('restore')} className="rounded bg-sky-600 px-3 py-1 hover:bg-sky-500 disabled:opacity-50">恢复</button>
      <button onClick={onClear} className="ml-2 rounded bg-slate-700 px-3 py-1 hover:bg-slate-600">取消</button>
    </div>
  )
}
