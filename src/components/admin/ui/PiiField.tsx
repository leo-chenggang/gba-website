'use client'

import { useEffect, useState } from 'react'

interface PiiFieldProps {
  /** 原始敏感值（如手機號） */
  value: string
  /** 是否啟用脫敏顯示，預設 true */
  masked?: boolean
  /** 點擊「查看」時觸發的解鎖回調 */
  onUnlock?: () => void
}

const AUTO_MASK_MS = 60_000

function maskValue(value: string): string {
  if (value.length <= 7) {
    return value.length > 4 ? `****${value.slice(-4)}` : '****'
  }
  const head = value.slice(0, 3)
  const tail = value.slice(-4)
  const middle = '*'.repeat(value.length - 7)
  return `${head}${middle}${tail}`
}

export function PiiField({ value, masked = true, onUnlock }: PiiFieldProps) {
  const [revealed, setRevealed] = useState(false)

  useEffect(() => {
    if (!revealed) return
    const timer = setTimeout(() => setRevealed(false), AUTO_MASK_MS)
    return () => clearTimeout(timer)
  }, [revealed])

  const handleUnlock = () => {
    onUnlock?.()
    setRevealed(true)
  }

  const isMasked = masked && !revealed
  const displayValue = isMasked ? maskValue(value) : value

  return (
    <span className="inline-flex items-center gap-2">
      <span className={`font-mono text-sm ${isMasked ? 'text-gray-600' : 'text-gray-900'}`}>
        {displayValue}
      </span>
      {isMasked && (
        <button
          type="button"
          onClick={handleUnlock}
          className="text-xs text-brand-navy underline underline-offset-2 transition-colors hover:text-brand-gold"
        >
          查看
        </button>
      )}
      {masked && revealed && (
        <span className="text-xs text-gray-400">已顯示，60 秒後自動遮罩</span>
      )}
    </span>
  )
}
