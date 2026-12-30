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

  return (
    <div style={theme}>
      <AiChatProvider>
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
      </AiChatProvider>
    </div>
  )
}
