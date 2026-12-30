'use client'

import { useAiChat } from '@/context/AiChatContext'
import { MessageCircleQuestion } from 'lucide-react'

// ════════════════════════════════════════════════════════════════
// LC-ONE V4.0 存量 SKU/权益包详情页快捷提问锚点芯片（src/components/pharmacy/SkuAskChips.tsx）
// 点击不跳转页面，直接唤起 GlobalAiDrawer 并自动发出上下文问题
// ════════════════════════════════════════════════════════════════

interface SkuAskChipsProps {
  drugFamilyId: number
  hkBrandName?: string | null
  genericName?: string | null
  mainlandBrand?: string | null
}

export default function SkuAskChips({ drugFamilyId, hkBrandName, genericName, mainlandBrand }: SkuAskChipsProps) {
  const { openDrawer } = useAiChat()
  const name = hkBrandName || genericName || '该药品'

  const chips = [
    mainlandBrand ? `和内地${mainlandBrand}是一样的吗？` : `${name}和内地版有什么区别？`,
    `${name}每天什么时候吃更平稳？`,
    `${name}能和保健品一起吃吗？`,
  ]

  return (
    <div className="flex flex-wrap gap-2">
      {chips.map((q) => (
        <button
          key={q}
          onClick={() => openDrawer({ mode: 'patient', drugFamilyId, initialQuery: q })}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full border border-[var(--brand-navy)]/20 bg-[var(--brand-navy)]/5 text-xs font-medium text-[var(--brand-navy)] hover:bg-[var(--brand-navy)]/10 transition-colors"
        >
          <MessageCircleQuestion className="w-3.5 h-3.5" />
          {q}
        </button>
      ))}
    </div>
  )
}
