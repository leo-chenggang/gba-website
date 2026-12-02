import prisma from '@/lib/prisma'
import NavbarClient from './NavbarClient'

export default async function Navbar() {
  const settings = await prisma.siteSettings.findFirst()
  const siteName = settings?.siteName || 'GBA Life Science'

  const links = [
    { href: '/', label: '首页' },
    { href: '/rights', label: '慢病权益包' },
    { href: '/smart-health', label: '数智家医' },
    { href: '/platform', label: '平台介绍' },
    { href: '/about', label: '关于我们' },
    { href: '/services', label: '服务' },
    { href: '/team', label: '团队' },
    { href: '/health-info', label: '健康资讯' },
    { href: '/pharmacy', label: '药品中心' },
    { href: '/partners', label: '合作伙伴' },
    { href: '/contact', label: '联系我们' },
  ]

  return <NavbarClient siteName={siteName} navLinks={links} logoUrl={settings?.logoUrl || ''} />
}