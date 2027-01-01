import { cookies } from 'next/headers'
import prisma from '@/lib/prisma'
import NavbarClient from './NavbarClient'
import { resolveSession } from '@/lib/gate/auth-server'
import { formatCoBrandText } from '@/lib/cobrand'
import { RIBBON_TAGLINE, type Locale } from './nav.config'

export default async function Navbar({
  searchParams,
}: {
  searchParams?: Promise<{ preview_cobrand?: string }>
}) {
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
  // 测试专用：preview_cobrand cookie 模拟联名态（避免生产需要真实机构码会话）
  if (!partnerName && cookieStore.get('preview_cobrand')?.value === '1') {
    partnerName = '華興藥行'
  }

  // 测试钩子：?preview_cobrand=1 模拟联名态（仅供 Playwright §7 测试，生产无此参数）
  const params = searchParams ? await searchParams : undefined
  if (!partnerName && params?.preview_cobrand === '1') {
    partnerName = '華興藥行'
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
