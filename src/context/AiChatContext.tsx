'use client'

import { createContext, useContext, useState, useCallback, type ReactNode } from 'react'

// ════════════════════════════════════════════════════════════════
// LC-ONE V4.0 全局 AI 药学协作抽屉状态（src/context/AiChatContext.tsx）
// 全站任意位置唤起 GlobalAiDrawer，携带上下文（药品/SKU/初始问题）
// ════════════════════════════════════════════════════════════════

export type AiChatMode = 'patient' | 'doctor'

export interface OpenDrawerOptions {
  mode?: AiChatMode
  skuId?: number
  drugFamilyId?: number
  initialQuery?: string
}

interface AiChatState {
  open: boolean
  mode: AiChatMode
  skuId?: number
  drugFamilyId?: number
  initialQuery?: string
}

interface AiChatContextValue {
  state: AiChatState
  openDrawer: (opts?: OpenDrawerOptions) => void
  closeDrawer: () => void
}

const AiChatContext = createContext<AiChatContextValue | null>(null)

export function AiChatProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<AiChatState>({ open: false, mode: 'patient' })

  const openDrawer = useCallback((opts?: OpenDrawerOptions) => {
    setState({
      open: true,
      mode: opts?.mode || 'patient',
      skuId: opts?.skuId,
      drugFamilyId: opts?.drugFamilyId,
      initialQuery: opts?.initialQuery,
    })
  }, [])

  const closeDrawer = useCallback(() => {
    setState((s) => ({ ...s, open: false }))
  }, [])

  return <AiChatContext.Provider value={{ state, openDrawer, closeDrawer }}>{children}</AiChatContext.Provider>
}

export function useAiChat(): AiChatContextValue {
  const ctx = useContext(AiChatContext)
  if (!ctx) throw new Error('useAiChat 必须在 AiChatProvider 内使用')
  return ctx
}
