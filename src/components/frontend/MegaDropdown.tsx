'use client'

import { useRef, useState, useEffect } from 'react'
import Link from 'next/link'
import { ChevronDown } from 'lucide-react'
import type { NavItem, Locale } from './nav.config'

interface Props {
  item: NavItem
  locale: Locale
  currentPath?: string
  onNavigate?: () => void
}

function labelOf(item: NavItem, locale: Locale): string {
  return locale === 'tw' ? item.zhHK : locale === 'en' ? item.en : item.zhCN
}

// FIX_02 §五/§六：Mega 下拉披露面板（120ms hover intent + ESC 关闭 + aria 无障碍）
export function MegaDropdown({ item, locale, currentPath, onNavigate }: Props) {
  const [open, setOpen] = useState(false)
  const rootRef = useRef<HTMLDivElement>(null)
  const triggerRef = useRef<HTMLButtonElement>(null)
  const hoverTimer = useRef<ReturnType<typeof setTimeout> | null>(null)
  const panelId = `nav-panel-${item.key}`

  const openNow = () => {
    if (hoverTimer.current) clearTimeout(hoverTimer.current)
    setOpen(true)
  }
  const closeLater = () => {
    if (hoverTimer.current) clearTimeout(hoverTimer.current)
    hoverTimer.current = setTimeout(() => setOpen(false), 120)
  }

  useEffect(() => {
    if (!open) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setOpen(false)
        triggerRef.current?.focus()
      }
    }
    const onDown = (e: PointerEvent) => {
      if (!rootRef.current?.contains(e.target as Node)) setOpen(false)
    }
    window.addEventListener('keydown', onKey)
    window.addEventListener('pointerdown', onDown)
    return () => {
      window.removeEventListener('keydown', onKey)
      window.removeEventListener('pointerdown', onDown)
    }
  }, [open])

  // 无 groups = leaf 直达
  if (!item.groups) {
    return (
      <Link
        href={item.href}
        onClick={onNavigate}
        aria-current={currentPath === item.href ? 'page' : undefined}
        className="shrink-0 whitespace-nowrap px-3 py-2 text-sm text-gray-700 hover:text-[var(--brand-navy)] hover:bg-gray-50 rounded-lg transition-colors motion-reduce:transition-none"
      >
        {labelOf(item, locale)}
      </Link>
    )
  }

  const isColumned = item.groups.length > 1

  return (
    <div
      ref={rootRef}
      className="relative"
      onMouseEnter={openNow}
      onMouseLeave={closeLater}
    >
      <button
        ref={triggerRef}
        type="button"
        aria-expanded={open}
        aria-controls={panelId}
        onClick={() => setOpen((v) => !v)}
        onKeyDown={(e) => {
          if (e.key === 'ArrowDown' && open) {
            e.preventDefault()
            const first = rootRef.current?.querySelector<HTMLElement>('a')
            first?.focus()
          }
        }}
        className="flex shrink-0 items-center gap-1 whitespace-nowrap px-3 py-2 text-sm text-gray-700 hover:text-[var(--brand-navy)] hover:bg-gray-50 rounded-lg transition-colors motion-reduce:transition-none"
      >
        {labelOf(item, locale)}
        <ChevronDown className={`w-3.5 h-3.5 opacity-60 transition-transform ${open ? 'rotate-180' : ''}`} />
      </button>

      {open && (
        <div
          id={panelId}
          role="menu"
          aria-label={labelOf(item, locale)}
          className={`absolute top-full left-0 mt-1 z-50 rounded-xl bg-white border border-gray-100 shadow-lg ${
            isColumned ? 'flex' : 'w-56'
          }`}
        >
          {item.groups.map((group) => (
            <div key={group.title.zhCN} className={isColumned ? 'min-w-[220px] px-4 py-3' : 'px-3 py-2'}>
              <p className="px-1 mb-1 text-xs font-semibold uppercase tracking-wide text-gray-400">
                {locale === 'tw' ? group.title.zhHK : locale === 'en' ? group.title.en : group.title.zhCN}
              </p>
              {group.items.map((c) => (
                <Link
                  key={c.href}
                  href={c.href}
                  role="menuitem"
                  onClick={onNavigate}
                  aria-current={currentPath === c.href ? 'page' : undefined}
                  className="block rounded-lg px-3 py-2 text-sm text-gray-600 hover:text-[var(--brand-navy)] hover:bg-gray-50 transition-colors motion-reduce:transition-none"
                >
                  {locale === 'tw' ? c.zhHK : locale === 'en' ? c.en : c.zhCN}
                </Link>
              ))}
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
