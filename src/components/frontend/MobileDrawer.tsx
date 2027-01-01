'use client'

import { useState } from 'react'
import Link from 'next/link'
import { ChevronDown, Sparkles, Stethoscope } from 'lucide-react'
import LanguageSwitcher from './LanguageSwitcher'
import { MAIN_NAV, PORTAL_LINKS, CONTACT_CTA, type Locale } from './nav.config'

interface Props {
  open: boolean
  onClose: () => void
  locale: Locale
  partnerName?: string | null
  fullCoBrandText: string
  onPortalClick?: (id: string) => void
}

// FIX_02 §六：<1024px 抽屉（置顶 CoBrand 横幅 + 手风琴 + 门户入口 + CTA + 语言）
export function MobileDrawer({ open, onClose, locale, partnerName, fullCoBrandText, onPortalClick }: Props) {
  const [openMenu, setOpenMenu] = useState<string | null>(null)

  if (!open) return null

  return (
    <div className="lg:hidden fixed inset-0 z-[60]">
      {/* 遮罩 */}
      <div className="absolute inset-0 bg-black/40" onClick={onClose} aria-hidden="true" />
      {/* 抽屉 */}
      <nav
        aria-label="移动端导航"
        className="absolute right-0 top-0 h-full w-[82%] max-w-sm bg-white shadow-xl overflow-y-auto"
      >
        {/* 置顶 CoBrand 横幅 */}
        {partnerName && (
          <div className="border-b border-slate-100 bg-slate-50 px-4 py-3">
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
