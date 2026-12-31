'use client'

import { useState } from 'react'
import Link from 'next/link'
import { ChevronDown, Sparkles, Stethoscope } from 'lucide-react'
import LanguageSwitcher from './LanguageSwitcher'
import { useAiChat } from '@/context/AiChatContext'
import { FestiveNavBanner } from '@/components/festivals/FestiveNavBanner'
import { useCoBrand } from '@/components/gate/ModalSequencer'
import { formatCoBrandText } from '@/lib/cobrand'

interface NavChildLink {
  href: string
  label: string
}
interface NavLink {
  href: string
  label: string
  children?: NavChildLink[]
}
interface Props {
  siteName: string
  logoUrl?: string
  navLinks: NavLink[]
}

export default function NavbarClient({ siteName, logoUrl, navLinks }: Props) {
  const [open, setOpen] = useState(false)
  const [openMenu, setOpenMenu] = useState<string | null>(null)
  const { openDrawer } = useAiChat()
  const cobrand = useCoBrand()

  return (
    <header className="sticky top-0 z-50 bg-white/95 backdrop-blur border-b border-gray-100">
      <FestiveNavBanner onReplay={() => window.dispatchEvent(new CustomEvent('gba:replay-cny'))} />
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          <Link href="/" className="flex items-center gap-2.5 shrink-0" onClick={() => { setOpen(false); setOpenMenu(null) }}>
            <img src={logoUrl || '/uploads/logo/gangyi-mark.svg'} alt={siteName} className="h-8 w-8 shrink-0" />
            <span className="text-base sm:text-lg font-bold text-[var(--brand-navy)] leading-tight whitespace-nowrap">{siteName}</span>
          </Link>

          {/* P3_02 三方联名徽章（输入机构码后显示机构名 × 双背书） */}
          {cobrand?.coBrandEnabled && cobrand.orgName && (
            <div className="hidden xl:flex items-center gap-2 shrink min-w-0" title={formatCoBrandText(cobrand.orgName)}>
              <span className="w-px h-5 bg-[#B39359]/50" />
              <span className="text-sm font-semibold text-[var(--brand-navy)] whitespace-nowrap">{cobrand.orgName}</span>
              <span className="text-xs text-gray-400 whitespace-nowrap truncate">× 大湾区香港医生协会 × 大湾区生命科技有限公司</span>
            </div>
          )}

          {/* Desktop nav（hover 下拉） */}
          <nav className="hidden lg:flex items-center gap-1">
            {navLinks.map((link) =>
              link.children ? (
                <div key={link.href} className="relative group">
                  <Link
                    href={link.href}
                    className="flex items-center gap-1 px-3 py-2 text-sm text-gray-600 hover:text-[var(--brand-navy)] hover:bg-gray-50 rounded-lg transition-colors"
                  >
                    {link.label}
                    <ChevronDown className="w-3.5 h-3.5 opacity-60 group-hover:rotate-180 transition-transform" />
                  </Link>
                  {/* 下拉面板 */}
                  <div className="absolute top-full left-0 mt-1 w-52 bg-white rounded-xl shadow-lg border border-gray-100 py-2 opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all translate-y-1 group-hover:translate-y-0">
                    {link.children.map((c) => (
                      <Link
                        key={c.href}
                        href={c.href}
                        className="block px-4 py-2 text-sm text-gray-600 hover:text-[var(--brand-navy)] hover:bg-gray-50 transition-colors"
                      >
                        {c.label}
                      </Link>
                    ))}
                  </div>
                </div>
              ) : (
                <Link
                  key={link.href}
                  href={link.href}
                  className="px-3 py-2 text-sm text-gray-600 hover:text-[var(--brand-navy)] hover:bg-gray-50 rounded-lg transition-colors"
                >
                  {link.label}
                </Link>
              )
            )}
          </nav>

          <div className="hidden lg:flex items-center gap-3 ml-2">
            <LanguageSwitcher />
            <button
              onClick={() => openDrawer({ mode: 'patient' })}
              className="flex items-center gap-1.5 px-3 py-2 text-sm font-semibold text-[var(--brand-navy)] bg-[var(--brand-gold)]/10 hover:bg-[var(--brand-gold)]/20 rounded-lg transition-colors"
            >
              <Sparkles className="w-4 h-4" />
              药学协作中心
            </button>
            <Link
              href="/doctor"
              className="flex items-center gap-1.5 px-3 py-2 text-sm font-semibold text-[var(--brand-navy)] hover:bg-gray-50 rounded-lg transition-colors"
            >
              <Stethoscope className="w-4 h-4" />
              医生学术
            </Link>
            <Link
              href="/contact"
              className="px-3 py-2 text-sm font-semibold text-[var(--brand-navy)] border border-[var(--brand-navy)] rounded-lg hover:bg-[var(--brand-navy)] hover:text-white transition-colors"
            >
              联系我们
            </Link>
          </div>

          {/* Mobile toggle */}
          <button
            onClick={() => setOpen(!open)}
            className="lg:hidden p-2 text-gray-500 hover:text-[var(--brand-navy)]"
            aria-label="菜单"
          >
            {open ? (
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            ) : (
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
              </svg>
            )}
          </button>
        </div>

        {/* Mobile menu（手风琴展开） */}
        {open && (
          <nav className="lg:hidden pb-4 border-t border-gray-100">
            {navLinks.map((link) =>
              link.children ? (
                <div key={link.href}>
                  <button
                    onClick={() => setOpenMenu(openMenu === link.href ? null : link.href)}
                    className="w-full flex items-center justify-between px-4 py-3 text-sm text-gray-600 hover:bg-gray-50 transition-colors"
                  >
                    {link.label}
                    <ChevronDown className={`w-4 h-4 transition-transform ${openMenu === link.href ? 'rotate-180' : ''}`} />
                  </button>
                  {openMenu === link.href && (
                    <div className="bg-gray-50">
                      {link.children.map((c) => (
                        <Link
                          key={c.href}
                          href={c.href}
                          onClick={() => setOpen(false)}
                          className="block px-8 py-2.5 text-sm text-gray-500 hover:text-[var(--brand-navy)] transition-colors"
                        >
                          {c.label}
                        </Link>
                      ))}
                    </div>
                  )}
                </div>
              ) : (
                <Link
                  key={link.href}
                  href={link.href}
                  onClick={() => setOpen(false)}
                  className="block px-4 py-3 text-sm text-gray-600 hover:text-[var(--brand-navy)] hover:bg-gray-50 transition-colors"
                >
                  {link.label}
                </Link>
              )
            )}
            <div className="flex items-center justify-between px-4 py-3">
              <LanguageSwitcher />
              <Link
                href="/contact"
                onClick={() => setOpen(false)}
                className="px-3 py-1.5 text-sm font-semibold text-[var(--brand-navy)] border border-[var(--brand-navy)] rounded-lg"
              >
                联系我们
              </Link>
            </div>
          </nav>
        )}
      </div>
    </header>
  )
}
