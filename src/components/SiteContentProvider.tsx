'use client'

import { createContext, useContext, useMemo, type ReactNode } from 'react'
import { interpolateContent, type ContentVars } from '@/lib/content/interpolate'

// P2_07 CMS 客户端上下文：仅注入当前页面所需 Key 子集，避免全站 JSON 进 RSC Payload

interface SiteContentContextValue {
  content: Record<string, string>
  allowed: Record<string, string[]>
}

const SiteContentContext = createContext<SiteContentContextValue>({
  content: {},
  allowed: {},
})

export function SiteContentProvider({
  initialMap,
  allowedMap,
  children,
}: {
  initialMap: Record<string, string>
  allowedMap?: Record<string, string[]>
  children: ReactNode
}) {
  const value = useMemo(
    () => ({ content: initialMap, allowed: allowedMap ?? {} }),
    [initialMap, allowedMap]
  )
  return <SiteContentContext.Provider value={value}>{children}</SiteContentContext.Provider>
}

export function useSiteContent() {
  const ctx = useContext(SiteContentContext)
  return {
    content: ctx.content,
    t: (key: string, vars?: ContentVars): string => {
      const raw = ctx.content[key]
      if (raw === undefined) return key
      const allowed = ctx.allowed[key] ?? []
      return interpolateContent(raw, vars ?? {}, allowed)
    },
  }
}
