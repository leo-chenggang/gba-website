'use client'

import { useEffect, useState } from 'react'
import { X } from 'lucide-react'
import { getCny2027RemainingMs, isCny2027Active } from '@/lib/config/festivals'

// P2_01 2027 丁未羊年新春短动画弹窗（5.5s 自动收起，24h 频控，reduced-motion 降级）

const STORAGE_KEY = 'gba_cny2027_seen_date'
const AUTO_CLOSE_MS = 5500

function todayKeyHkt(): string {
  return new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Hong_Kong' }).format(new Date())
}

export function Cny2027PopupModal({
  initialActive,
  onClose,
}: {
  initialActive: boolean
  onClose?: () => void
}) {
  const [open, setOpen] = useState(false)

  useEffect(() => {
    if (!initialActive || !isCny2027Active()) return
    try {
      if (window.localStorage.getItem(STORAGE_KEY) === todayKeyHkt()) return
      window.localStorage.setItem(STORAGE_KEY, todayKeyHkt())
    } catch {
      // 隐私模式忽略 localStorage 错误
    }
    setOpen(true)

    const closeTimer = window.setTimeout(() => setOpen(false), AUTO_CLOSE_MS)
    const remaining = getCny2027RemainingMs()
    const expiryTimer =
      remaining > 0 && remaining <= 86_400_000
        ? window.setTimeout(() => setOpen(false), remaining)
        : undefined

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false)
    }
    window.addEventListener('keydown', onKeyDown)

    return () => {
      window.clearTimeout(closeTimer)
      if (expiryTimer) window.clearTimeout(expiryTimer)
      window.removeEventListener('keydown', onKeyDown)
    }
  }, [initialActive])

  function close() {
    setOpen(false)
    onClose?.()
  }

  if (!open) return null

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="2027丁未羊年新春祝福"
      className="fixed inset-0 z-[100] flex items-center justify-center bg-black/55 p-4 backdrop-blur-sm"
      onClick={close}
    >
      <div
        className="relative w-full max-w-md overflow-hidden rounded-2xl border border-[#D4AF37]/60 bg-[#FFFDF7] p-7 text-center shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="absolute inset-x-0 top-0 h-1.5 bg-gradient-to-r from-[#991B1B] via-[#D4AF37] to-[#991B1B]" />

        <button
          type="button"
          onClick={close}
          aria-label="关闭新春祝福"
          className="absolute right-3.5 top-3.5 inline-flex items-center gap-1 rounded-full bg-[#991B1B]/10 px-2.5 py-1 text-xs font-medium text-[#991B1B] hover:bg-[#991B1B]/20"
        >
          <span>跳过</span>
          <X className="h-3.5 w-3.5" />
        </button>

        <p className="mt-1 text-xs font-medium tracking-[0.28em] text-[#B48A1E]">
          丁未岁首 · 恭贺新禧
        </p>

        <div className="mx-auto my-4 flex h-36 w-36 items-center justify-center motion-safe:animate-bounce">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/images/festivals/cny-2027-goat.webp"
            alt="2027丁未羊年吉羊"
            className="h-36 w-36 object-contain drop-shadow-md"
          />
        </div>

        <h2 className="text-2xl font-semibold tracking-wider text-[#991B1B]">
          岁启丁未 · 福羊献康
        </h2>

        <div className="mt-4 space-y-1.5 text-[15px] leading-relaxed text-[#2C241B]">
          <p>身安为本，岁岁常安，</p>
          <p>以追夙愿，不负韶华；</p>
          <p>立足今昔，笃行致远，</p>
          <p>厚植长远，家国同春。</p>
        </div>

        <p className="mt-5 text-xs text-[#6B5E4F]">港壹医 · 大湾区生命科技 敬贺</p>
      </div>
    </div>
  )
}
