'use client'

import { useState, useEffect } from 'react'
import Link from 'next/link'

export default function CookieBanner() {
  const [show, setShow] = useState(false)

  useEffect(() => {
    if (!localStorage.getItem('cookie-consent')) setShow(true)
  }, [])

  if (!show) return null

  return (
    <div className="fixed bottom-0 left-0 right-0 z-50 p-4 bg-white border-t border-gray-200 shadow-lg">
      <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4">
        <p className="text-sm text-gray-600">
          🍪 本网站使用 Cookie 以改善用户体验。继续使用即表示您同意我们的
          <Link href="/compliance/cookie-policy" className="text-brand-blue underline mx-1">Cookie 政策</Link>。
        </p>
        <button
          onClick={() => { localStorage.setItem('cookie-consent', 'true'); setShow(false) }}
          className="px-6 py-2 bg-[var(--brand-navy)] text-white text-sm font-semibold rounded-lg hover:bg-brand-navy-soft shrink-0"
        >
          接受
        </button>
      </div>
    </div>
  )
}