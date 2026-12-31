'use client'

import { useRouter } from 'next/navigation'
import { useState } from 'react'

export default function RestoreButton({ resourceType, id }: { resourceType: 'DrugFamily' | 'RightsSku'; id: number }) {
  const router = useRouter()
  const [loading, setLoading] = useState(false)

  const onRestore = async () => {
    setLoading(true)
    try {
      const res = await fetch('/api/admin/trash/restore', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ resourceType, id }),
      })
      if (res.ok) {
        router.refresh()
      } else {
        alert('恢复失败，请稍后重试')
      }
    } catch {
      alert('恢复失败，请检查网络')
    } finally {
      setLoading(false)
    }
  }

  return (
    <button
      onClick={onRestore}
      disabled={loading}
      className="px-3 py-1.5 rounded-lg text-xs font-medium bg-brand-navy text-white hover:bg-brand-navy-deep disabled:opacity-50 transition-colors"
    >
      {loading ? '恢复中…' : '恢复'}
    </button>
  )
}
