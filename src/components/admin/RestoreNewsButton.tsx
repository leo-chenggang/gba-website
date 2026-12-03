'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'

export default function RestoreNewsButton({ id }: { id: number }) {
  const router = useRouter()
  const [restoring, setRestoring] = useState(false)

  const restore = async () => {
    setRestoring(true)
    try {
      await fetch(`/api/news/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ isActive: true }),
      })
      router.refresh()
    } catch {
      alert('恢复失败')
      setRestoring(false)
    }
  }

  return (
    <button
      onClick={restore}
      disabled={restoring}
      className="px-3 py-1.5 text-xs font-medium text-emerald-600 border border-emerald-200 rounded-lg hover:bg-emerald-50 disabled:opacity-60"
    >
      {restoring ? '恢复中...' : '恢复'}
    </button>
  )
}
