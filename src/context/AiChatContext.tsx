'use client'

import { createContext, useContext, useState, useCallback, type ReactNode } from 'react'

// ════════════════════════════════════════════════════════════════
// LC-ONE V4.0 全局 AI 药学协作抽屉状态（src/context/AiChatContext.tsx）
// 全站任意位置唤起 GlobalAiDrawer，携带上下文（药品/SKU/初始问题）
// 附：管理码准入弹窗 + 5 项安全问卷弹窗开关
// ════════════════════════════════════════════════════════════════

export type AiChatMode = 'patient' | 'doctor'

export interface OpenDrawerOptions {
  mode?: AiChatMode
  skuId?: number
  drugFamilyId?: number
  initialQuery?: string
}

export interface QuizOptions {
  drugFamilyId?: number
  skuId?: number
  triggerTags?: string[]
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
  orgGateOpen: boolean
  openOrgGate: () => void
  closeOrgGate: () => void
  quiz: QuizOptions & { open: boolean }
  openQuiz: (opts?: QuizOptions) => void
  closeQuiz: () => void
}

const AiChatContext = createContext<AiChatContextValue | null>(null)

export function AiChatProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<AiChatState>({ open: false, mode: 'patient' })
  const [orgGateOpen, setOrgGateOpen] = useState(false)
  const [quiz, setQuiz] = useState<QuizOptions & { open: boolean }>({ open: false })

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

  const openOrgGate = useCallback(() => setOrgGateOpen(true), [])
  const closeOrgGate = useCallback(() => setOrgGateOpen(false), [])
  const openQuiz = useCallback((opts?: QuizOptions) => setQuiz({ open: true, ...opts }), [])
  const closeQuiz = useCallback(() => setQuiz({ open: false }), [])

  return (
    <AiChatContext.Provider
      value={{ state, openDrawer, closeDrawer, orgGateOpen, openOrgGate, closeOrgGate, quiz, openQuiz, closeQuiz }}
    >
      {children}
    </AiChatContext.Provider>
  )
}

export function useAiChat(): AiChatContextValue {
  const ctx = useContext(AiChatContext)
  if (!ctx) throw new Error('useAiChat 必须在 AiChatProvider 内使用')
  return ctx
}
