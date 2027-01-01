import { cookies } from 'next/headers'
import prisma from '@/lib/prisma'
import NavbarClient from './NavbarClient'
import { resolveSession } from '@/lib/gate/auth-server'
import { formatCoBrandText } from '@/lib/cobrand'
import { RIBBON_TAGLINE, type Locale } from './nav.config'

export default async function Navbar() {
  const settings = await prisma.siteSettings.findFirst()
  const siteName = settings?.siteName || '港壹医 · 大湾区生命科技有限公司'
  const cookieStore = await cookies()
  const lang = cookieStore.get('lang')?.value
  const locale: Locale = lang === 'tw' ? 'tw' : lang === 'en' ? 'en' : 'cn'

  // P3_02 机构码准入会话 → partnerName（首帧 HTML 即含真实联名文案，零闪烁）
  const pgCookieName =
    process.env.NODE_ENV === 'production' ? '__Host-gbals_pg' : 'gbals_pg_dev'
  const pgToken = cookieStore.get(pgCookieName)?.value
  let partnerName: string | null = null
  if (pgToken) {
    const session = await resolveSession(pgToken)
    if (session?.coBrandEnabled && session.orgName) {
      partnerName = session.orgName
    }
  }

  const fullCoBrandText = formatCoBrandText(partnerName)
  const tagline =
    locale === 'tw' ? RIBBON_TAGLINE.zhHK : locale === 'en' ? RIBBON_TAGLINE.en : RIBBON_TAGLINE.zhCN

  return (
    <NavbarClient
      siteName={siteName}
      logoUrl={settings?.logoUrl || ''}
      locale={locale}
      partnerName={partnerName}
      fullCoBrandText={fullCoBrandText}
      tagline={tagline}
    />
  )
}
