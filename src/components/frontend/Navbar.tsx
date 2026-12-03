import { cookies } from 'next/headers'
import prisma from '@/lib/prisma'
import NavbarClient from './NavbarClient'

export default async function Navbar() {
  const settings = await prisma.siteSettings.findFirst()
  const siteName = settings?.siteName || 'GBA Life Science'
  const lang = (await cookies()).get('lang')?.value || 'cn'
  const isEn = lang === 'en'

  const links = [
    { href: '/', label: '首页', labelEn: 'Home' },
    { href: '/rights', label: '慢病权益包', labelEn: 'Chronic Care Plans' },
    { href: '/smart-health', label: '数智家医', labelEn: 'Smart Health' },
    { href: '/platform', label: '平台介绍', labelEn: 'Platform' },
    { href: '/about', label: '关于我们', labelEn: 'About Us' },
    { href: '/services', label: '服务', labelEn: 'Services' },
    { href: '/pairings', label: '处方药配对', labelEn: 'Drug Pairings' },
    { href: '/health-info', label: '健康资讯', labelEn: 'Health Info' },
    { href: '/pharmacy', label: '药品中心', labelEn: 'Pharmacy' },
    { href: '/partners', label: '合作伙伴', labelEn: 'Partners' },
    { href: '/contact', label: '联系我们', labelEn: 'Contact' },
  ].map((l) => ({ href: l.href, label: isEn ? l.labelEn : l.label }))

  return <NavbarClient siteName={siteName} navLinks={links} logoUrl={settings?.logoUrl || ''} />
}
