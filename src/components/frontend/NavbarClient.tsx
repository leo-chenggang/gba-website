'use client'

import { useState } from 'react'
import Link from 'next/link'
import { Menu, X } from 'lucide-react'
import LanguageSwitcher from './LanguageSwitcher'
import { CoBrandRibbon } from './CoBrandRibbon'
import { MegaDropdown } from './MegaDropdown'
import { MobileDrawer } from './MobileDrawer'
import { MAIN_NAV, PORTAL_LINKS, CONTACT_CTA, type Locale } from './nav.config'
import { useAiChat } from '@/context/AiChatContext'
import { FestiveNavBanner } from '@/components/festivals/FestiveNavBanner'
import { useCoBrand } from '@/components/gate/ModalSequencer'
import { formatCoBrandText } from '@/lib/cobrand'

interface Props {
  siteName: string
  logoUrl?: string
  locale: Locale
  partnerName: string | null
  fullCoBrandText: string
  tagline: string
}

export default function NavbarClient({
  siteName,
  logoUrl,
  locale,
  partnerName,
  fullCoBrandText,
  tagline,
}: Props) {
  const [mobileOpen, setMobileOpen] = useState(false)
  const { openDrawer } = useAiChat()
  const cobrand = useCoBrand()

  // client context 优先（验码后实时更新），fallback server 端读的 partnerName
  const effectiveOrgName =
    cobrand?.coBrandEnabled && cobrand.orgName ? cobrand.orgName : partnerName
  const effectiveCoBrandText = formatCoBrandText(effectiveOrgName)

  const portalLinks = PORTAL_LINKS.map((l) => ({
    id: l.id,
    href: l.href,
    label: locale === 'tw' ? l.zhHK : locale === 'en' ? l.en : l.zhCN,
  }))

  const contactLabel =
    locale === 'tw' ? CONTACT_CTA.zhHK : locale === 'en' ? CONTACT_CTA.en : CONTACT_CTA.zhCN

  const handlePortalClick = (id: string) => {
    if (id === 'pharmacy-hub') openDrawer({ mode: 'patient' })
  }

  // 拆分站名：主名 + 副标题（lg 藏副标题，xl 显示完整）
  const [mainName, ...subtitleParts] = siteName.split(' · ')
  const subtitle = subtitleParts.join(' · ')

  return (
    <header className="sticky top-0 z-50 bg-white/95 backdrop-blur">
      <FestiveNavBanner onReplay={() => window.dispatchEvent(new CustomEvent('gba:replay-cny'))} />

      {/* Zone 0：32px Top Utility / Co-Brand Ribbon（CLS=0 恒定占位） */}
      <CoBrandRibbon
        partnerName={effectiveOrgName}
        fullCoBrandText={effectiveCoBrandText}
        tagline={tagline}
        portalLinks={portalLinks}
        languageSlot={<LanguageSwitcher />}
        onPortalClick={handlePortalClick}
      />

      {/* Main 64px Bar：Zone 1 Logo + Zone 2 五项导航 + Zone 3 主 CTA */}
      <div className="border-b border-gray-100">
        <div className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            {/* Zone 1 Logo */}
            <Link
              href="/"
              className="flex shrink-0 items-center gap-2.5"
              onClick={() => setMobileOpen(false)}
            >
              <img
                src={logoUrl || '/uploads/logo/gangyi-mark.svg'}
                alt={mainName}
                className="h-8 w-8 shrink-0"
              />
              <span className="text-base font-bold text-[var(--brand-navy)] leading-tight whitespace-nowrap">
                {mainName}
                {subtitle && (
                  <span className="hidden xl:inline text-sm font-medium text-gray-400"> · {subtitle}</span>
                )}
              </span>
            </Link>

            {/* Zone 2 五项导航（whitespace-nowrap shrink-0 防挤压） */}
            <nav
              aria-label="主导航"
              className="hidden lg:flex items-center gap-1 lg:gap-2"
            >
              {MAIN_NAV.map((item) => (
                <MegaDropdown
                  key={item.key}
                  item={item}
                  locale={locale}
                  onNavigate={() => setMobileOpen(false)}
                />
              ))}
            </nav>

            {/* Zone 3 Primary CTA */}
            <div className="hidden lg:block shrink-0">
              <Link
                href={CONTACT_CTA.href}
                className="inline-flex whitespace-nowrap rounded-lg bg-[var(--brand-navy)] px-4 py-2 text-sm font-semibold text-white hover:bg-[var(--brand-navy-soft)] transition-colors motion-reduce:transition-none"
              >
                {contactLabel}
              </Link>
            </div>

            {/* Mobile toggle */}
            <button
              onClick={() => setMobileOpen(!mobileOpen)}
              className="lg:hidden p-2 text-gray-500 hover:text-[var(--brand-navy)]"
              aria-label={mobileOpen ? '关闭菜单' : '打开菜单'}
              aria-expanded={mobileOpen}
            >
              {mobileOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Drawer（<1024px） */}
      <MobileDrawer
        open={mobileOpen}
        onClose={() => setMobileOpen(false)}
        locale={locale}
        partnerName={effectiveOrgName}
        fullCoBrandText={effectiveCoBrandText}
        onPortalClick={handlePortalClick}
      />
    </header>
  )
}
