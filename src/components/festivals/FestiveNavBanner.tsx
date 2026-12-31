'use client'

import { useState, useEffect } from 'react'
import { isCny2027Active } from '@/lib/config/festivals'

// P2_01 全站节日导航特效（到期自动隐藏，DOM 零残留）
// 2px 朱砂→鎏金渐变顶线 + 「丁未吉羊」鎏金微章（点击重播祝福弹窗）

export function FestiveNavBanner({ onReplay }: { onReplay?: () => void }) {
  const [active, setActive] = useState(false)

  useEffect(() => {
    setActive(isCny2027Active())
    const remaining = Date.parse(
      process.env.NEXT_PUBLIC_CNY_2027_END_AT || '2027-02-21T00:00:00+08:00'
    )
    if (Number.isNaN(remaining)) return
    const ms = remaining - Date.now()
    if (ms > 0 && ms <= 86_400_000) {
      const t = window.setTimeout(() => setActive(false), ms)
      return () => window.clearTimeout(t)
    }
  }, [])

  if (!active) return null

  return (
    <>
      <div className="h-[2px] w-full bg-gradient-to-r from-[#991B1B] via-[#D4AF37] to-[#991B1B]" />
      {onReplay && (
        <button
          onClick={onReplay}
          aria-label="重播2027丁未羊年祝福"
          className="ml-2 inline-flex items-center gap-1 rounded-full border border-[#D4AF37]/60 bg-[#FFFDF7] px-2 py-0.5 text-[11px] font-medium text-[#B48A1E] transition hover:bg-[#D4AF37]/10"
        >
          🐑 丁未吉羊
        </button>
      )}
    </>
  )
}
