import CookieBanner from '@/components/frontend/CookieBanner'
import Navbar from '@/components/frontend/Navbar'
import Footer from '@/components/frontend/Footer'
import AutoRefresh from '@/components/frontend/AutoRefresh'
import ScrollToTop from '@/components/frontend/ScrollToTop'
import FloatingInquiryButton from '@/components/frontend/FloatingInquiryButton'

export default function FrontendLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <>
      <Navbar />
      <main className="min-h-screen">{children}</main>
      <Footer />
      <CookieBanner />
      <AutoRefresh interval={60} />
      <ScrollToTop />
      <FloatingInquiryButton />
    </>
  )
}