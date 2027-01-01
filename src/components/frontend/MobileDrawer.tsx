'use client'

import { useState, useRef, useEffect } from 'react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { ChevronDown, Sparkles, Stethoscope, X } from 'lucide-react'
import LanguageSwitcher from './LanguageSwitcher'
import { useBodyScrollLock } from '@/hooks/useBodyScrollLock'
import { MAIN_NAV, PORTAL_LINKS, CONTACT_CTA, type Locale } from './nav.config'

interface Props {
  open: boolean
  onClose: () => void
  locale: Locale
  partnerName?: string | null
  fullCoBrandText: string
  onPortalClick?: (id: string) => void
  triggerRef?: React.RefObject<HTMLButtonElement | null>
}

// FIX_03 §4.2 Bug3：抽屉 body 滚动锁定 + 焦点管理 + 安全区 + overscroll
export function MobileDrawer({
  open,
  onClose,
  locale,
  partnerName,
  fullCoBrandText,
  onPortalClick,
  triggerRef,
}: Props) {
  const [openMenu, setOpenMenu] = useState<string | null>(null)
  const panelRef = useRef<HTMLDivElement>(null)
  const closeBtnRef = useRef<HTMLButtonElement>(null)
  const pathname = usePathname()

  // Bug3：跨浏览器 body 滚动锁定
  useBodyScrollLock(open)

  // 路由变化自动关闭抽屉
  useEffect(() => {
    if (open) onClose()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pathname])

  // 焦点管理：打开聚焦关闭按钮，ESC 归还焦点到触发按钮
  useEffect(() => {
    if (open) {
      closeBtnRef.current?.focus()
      const onKey = (e: KeyboardEvent) => {
        if (e.key === 'Escape') {
          e.preventDefault()
          onClose()
          triggerRef?.current?.focus()
        }
        // Tab 焦点陷阱：在抽屉面板内循环
        if (e.key === 'Tab' && panelRef.current) {
          const focusables = panelRef.current.querySelectorAll<HTMLElement>(
            'a[href], button:not([disabled]), input, [tabindex]:not([tabindex="-1"])'
          )
          if (focusables.length === 0) return
          const first = focusables[0]
          const last = focusables[focusables.length - 1]
          if (e.shiftKey && document.activeElement === first) {
            e.preventDefault()
            last.focus()
          } else if (!e.shiftKey && document.activeElement === last) {
            e.preventDefault()
            first.focus()
          }
        }
      }
      window.addEventListener('keydown', onKey)
      return () => window.removeEventListener('keydown', onKey)
    }
  }, [open, onClose, triggerRef])

  if (!open) return null

  return (
    <div className="lg:hidden fixed inset-0 z-[var(--z-drawer-backdrop)]">
      {/* 遮罩 */}
      <div className="absolute inset-0 bg-black/40" onClick={onClose} aria-hidden="true" />
      {/* 抽屉 */}
      <nav
        ref={panelRef}
        aria-label="移动端导航"
        aria-modal="true"
        role="dialog"
        className="absolute right-0 top-0 h-[100dvh] w-[82%] max-w-sm bg-white shadow-xl overflow-y-auto overscroll-contain [-webkit-overflow-scrolling:touch]"
        style={{
          paddingTop: 'env(safe-area-inset-top)',
          paddingBottom: 'env(safe-area-inset-bottom)',
        }}
      >
        {/* 关闭按钮（44×44 触控靶区） */}
        <button
          ref={closeBtnRef}
          type="button"
          onClick={onClose}
          aria-label="关闭菜单"
          className="absolute right-3 top-3 z-10 flex h-11 w-11 items-center justify-center rounded-lg text-gray-500 hover:bg-gray-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-700"
        >
          <X className="h-5 w-5" />
        </button>

        {/* 置顶 CoBrand 横幅 */}
        {partnerName && (
          <div className="border-b border-slate-100 bg-slate-50 px-4 py-3 pr-14">
            <p className="text-xs leading-relaxed text-slate-600">{fullCoBrandText}</p>
          </div>
        )}

        {/* 手风琴菜单 */}
        <div className="px-2 py-2">
          {MAIN_NAV.map((item) => {
            const label = locale === 'tw' ? item.zhHK : locale === 'en' ? item.en : item.zhCN
            if (!item.groups) {
              return (
                <Link
                  key={item.key}
                  href={item.href}
                  onClick={onClose}
                  className="block px-4 py-3 text-sm font-medium text-gray-700 hover:bg-gray-50 rounded-lg transition-colors motion-reduce:transition-none"
                >
                  {label}
                </Link>
              )
            }
            return (
              <div key={item.key}>
                <button
                  onClick={() => setOpenMenu(openMenu === item.key ? null : item.key)}
                  aria-expanded={openMenu === item.key}
                  className="w-full flex items-center justify-between px-4 py-3 text-sm font-medium text-gray-700 hover:bg-gray-50 rounded-lg transition-colors motion-reduce:transition-none"
                >
                  {label}
                  <ChevronDown className={`w-4 h-4 transition-transform ${openMenu === item.key ? 'rotate-180' : ''}`} />
                </button>
                {openMenu === item.key && (
                  <div className="bg-gray-50/70 rounded-lg mb-1">
                    {item.groups.map((group) => (
                      <div key={group.title.zhCN} className="px-4 py-1">
                        <p className="px-2 pt-2 pb-1 text-[11px] font-semibold uppercase tracking-wide text-gray-400">
                          {locale === 'tw' ? group.title.zhHK : locale === 'en' ? group.title.en : group.title.zhCN}
                        </p>
                        {group.items.map((c) => (
                          <Link
                            key={c.href}
                            href={c.href}
                            onClick={onClose}
                            className="block px-2 py-2 text-sm text-gray-600 hover:text-[var(--brand-navy)] transition-colors motion-reduce:transition-none"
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
          })}
        </div>

        {/* 门户入口 */}
        <div className="border-t border-gray-100 px-4 py-3 space-y-2">
          {PORTAL_LINKS.map((link) => {
            const label = locale === 'tw' ? link.zhHK : locale === 'en' ? link.en : link.zhCN
            if (link.href) {
              return (
                <Link
                  key={link.id}
                  href={link.href}
                  onClick={onClose}
                  className="flex items-center gap-2 px-3 py-2.5 text-sm font-medium text-[var(--brand-navy)] hover:bg-gray-50 rounded-lg transition-colors motion-reduce:transition-none"
                >
                  <Stethoscope className="w-4 h-4" />
                  {label}
                </Link>
              )
            }
            return (
              <button
                key={link.id}
                onClick={() => {
                  onClose()
                  onPortalClick?.(link.id)
                }}
                className="flex w-full items-center gap-2 px-3 py-2.5 text-sm font-medium text-[var(--brand-navy)] hover:bg-gray-50 rounded-lg transition-colors motion-reduce:transition-none"
              >
                <Sparkles className="w-4 h-4" />
                {label}
              </button>
            )
          })}
        </div>

        {/* CTA + 语言 */}
        <div className="border-t border-gray-100 px-4 py-3 flex items-center justify-between gap-3">
          <LanguageSwitcher />
          <Link
            href={CONTACT_CTA.href}
            onClick={onClose}
            className="px-4 py-2 text-sm font-semibold text-white bg-[var(--brand-navy)] rounded-lg"
          >
            {locale === 'tw' ? CONTACT_CTA.zhHK : locale === 'en' ? CONTACT_CTA.en : CONTACT_CTA.zhCN}
          </Link>
        </div>
      </nav>
    </div>
  )
}
