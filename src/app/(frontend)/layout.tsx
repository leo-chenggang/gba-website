import { cookies } from 'next/headers'
import CookieBanner from '@/components/frontend/CookieBanner'
import Navbar from '@/components/frontend/Navbar'
import Footer from '@/components/frontend/Footer'
import AutoRefresh from '@/components/frontend/AutoRefresh'
import ScrollToTop from '@/components/frontend/ScrollToTop'
import FloatingInquiryButton from '@/components/frontend/FloatingInquiryButton'
import { AiChatProvider } from '@/context/AiChatContext'
import GlobalAiDrawer from '@/components/pharmacy/GlobalAiDrawer'
import OrgCodeGateModal from '@/components/pharmacy/OrgCodeGateModal'
import SafetyQuizModal from '@/components/pharmacy/SafetyQuizModal'
import { getOrgByCode, safeHex } from '@/lib/org-theme'
import { ModalSequencer } from '@/components/gate/ModalSequencer'
import { resolveSession } from '@/lib/gate/auth-server'
import prisma from '@/lib/prisma'

export default async function FrontendLayout({
  children,
}: {
  children: React.ReactNode
}) {
  // 服务端读 org_code Cookie → 注入白标主题 CSS 变量（SSR 首屏无闪烁换肤）
  const cookieStore = await cookies()
  const org = await getOrgByCode(cookieStore.get('org_code')?.value)
  const theme = {
    '--brand-navy': safeHex(org?.primaryColor, '#0A2647'),
    '--brand-gold': safeHex(org?.accentColor, '#C9A84C'),
  } as React.CSSProperties

  // P3_02 机构码准入会话判定 + 官方电话
  const pgCookieName =
    process.env.NODE_ENV === 'production' ? '__Host-gbals_pg' : 'gbals_pg_dev'
  const pgToken = cookieStore.get(pgCookieName)?.value
  let gateUnlocked = true
  let gateOrg: { orgName: string; shortName: string; coBrandEnabled: boolean } | null = null
  if (pgToken) {
    const session = await resolveSession(pgToken)
    if (session) {
      gateUnlocked = true
      gateOrg = {
        orgName: session.orgName,
        shortName: session.shortName,
        coBrandEnabled: session.coBrandEnabled,
      }
    } else {
      gateUnlocked = false
    }
  } else {
    // 未配置任何 ACTIVE 合作机构时不强制准入（避免影响无机构部署阶段）
    const activeOrgCount = await prisma.partnerOrganization.count({
      where: { status: 'ACTIVE' },
    })
    gateUnlocked = activeOrgCount === 0
  }

  const settings = await prisma.siteSettings.findFirst()
  const officialPhone = settings?.phone ?? ''

  return (
    <div style={theme}>
      <AiChatProvider>
        <ModalSequencer
          initialUnlocked={gateUnlocked}
          initialOrg={gateOrg}
          officialPhone={officialPhone}
        >
          <Navbar />
          <main className="min-h-screen">{children}</main>
          <Footer />
          <CookieBanner />
          <AutoRefresh interval={60} />
          <ScrollToTop />
          <FloatingInquiryButton />
          <GlobalAiDrawer />
          <OrgCodeGateModal />
          <SafetyQuizModal />
        </ModalSequencer>
      </AiChatProvider>
    </div>
  )
}
