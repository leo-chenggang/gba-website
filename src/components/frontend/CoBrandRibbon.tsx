'use client'

import { useState, useRef, useEffect } from 'react'

interface PortalLink {
  id: string
  href: string | null
  label: string
}

interface Props {
  partnerName?: string | null
  fullCoBrandText: string
  tagline: string
  portalLinks: PortalLink[]
  languageSlot: React.ReactNode
  onPortalClick?: (id: string) => void
}

// FIX_02 §6：32px Top Utility / Co-Brand Ribbon
// 左侧：长三方联名独享整行（无联名时静态信任标语）；右侧：专业入口 + 语言切换
// CLS=0 保障：外层恒定 hidden lg:flex h-8 w-full，绝不返回 null
export function CoBrandRibbon({
  partnerName,
  fullCoBrandText,
  tagline,
  portalLinks,
  languageSlot,
  onPortalClick,
}: Props) {
  const [open, setOpen] = useState(false)
  const triggerRef = useRef<HTMLButtonElement>(null)
  const popoverRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!open) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setOpen(false)
        triggerRef.current?.focus()
      }
    }
    const onClick = (e: PointerEvent) => {
      if (
        !popoverRef.current?.contains(e.target as Node) &&
        !triggerRef.current?.contains(e.target as Node)
      ) {
        setOpen(false)
      }
    }
    window.addEventListener('keydown', onKey)
    window.addEventListener('pointerdown', onClick)
    return () => {
      window.removeEventListener('keydown', onKey)
      window.removeEventListener('pointerdown', onClick)
    }
  }, [open])

  return (
    <div
      data-testid="top-utility-ribbon"
      className="hidden lg:flex h-8 w-full items-center border-b border-slate-200/80 bg-slate-50 text-xs text-slate-600"
    >
      <div className="mx-auto flex w-full max-w-[1440px] items-center justify-between gap-6 px-6 xl:px-8">
        {/* 左侧：CoBrand 或静态标语（恒定占位，CLS=0） */}
        <div className="relative flex min-w-0 flex-1 items-center">
          {partnerName ? (
            <>
              <button
                ref={triggerRef}
                type="button"
                data-testid="cobrand-badge"
                aria-expanded={open}
                aria-controls="cobrand-popover"
                onClick={() => setOpen((v) => !v)}
                className="flex min-w-0 max-w-full items-center gap-1.5 rounded px-1 py-0.5 text-left font-medium text-slate-700 hover:text-slate-950 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-700 motion-reduce:transition-none"
              >
                <span className="inline-block h-1.5 w-1.5 shrink-0 rounded-full bg-teal-600" aria-hidden="true" />
                <span className="truncate">{fullCoBrandText}</span>
              </button>
              {open && (
                <div
                  ref={popoverRef}
                  id="cobrand-popover"
                  role="dialog"
                  aria-label={fullCoBrandText}
                  className="absolute left-0 top-full z-50 mt-1.5 w-max max-w-md rounded-lg border border-slate-200 bg-white p-3 text-xs leading-relaxed text-slate-700 shadow-lg"
                >
                  {fullCoBrandText}
                </div>
              )}
            </>
          ) : (
            <span className="truncate text-slate-500">{tagline}</span>
          )}
        </div>

        {/* 右侧：专业入口 + 语言切换 */}
        <div className="flex shrink-0 items-center gap-3 whitespace-nowrap">
          {portalLinks.map((link, idx) => (
            <div key={link.id} className="flex shrink-0 items-center gap-3">
              {idx > 0 && <span className="h-3 w-px bg-slate-300" aria-hidden="true" />}
              {link.href ? (
                <a
                  href={link.href}
                  className="shrink-0 whitespace-nowrap font-medium text-slate-700 hover:text-teal-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-700 motion-reduce:transition-none"
                >
                  {link.label}
                </a>
              ) : (
                <button
                  type="button"
                  onClick={() => onPortalClick?.(link.id)}
                  className="shrink-0 whitespace-nowrap font-medium text-slate-700 hover:text-teal-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-700 motion-reduce:transition-none"
                >
                  {link.label}
                </button>
              )}
            </div>
          ))}
          <span className="h-3 w-px bg-slate-300" aria-hidden="true" />
          {languageSlot}
        </div>
      </div>
    </div>
  )
}
