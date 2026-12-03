'use client'

import { useEffect } from 'react'
import { usePathname } from 'next/navigation'

// 访客追踪 beacon（fire-and-forget，对齐 Plausible/Umami 无侵入追踪）
export default function VisitorTracker() {
  const pathname = usePathname()

  useEffect(() => {
    fetch('/api/track', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ page: pathname }),
      keepalive: true,
    }).catch(() => {})
  }, [pathname])

  return null
}
