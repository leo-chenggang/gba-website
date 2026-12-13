import { cookies } from 'next/headers'
import prisma from '@/lib/prisma'
import NavbarClient from './NavbarClient'

export interface NavChild {
  href: string
  label: string
  labelEn: string
}
export interface NavItem {
  href: string
  label: string
  labelEn: string
  children?: NavChild[]
}

export default async function Navbar() {
  const settings = await prisma.siteSettings.findFirst()
  const siteName = settings?.siteName || '港壹医 · 大湾区生命科技有限公司'
  const lang = (await cookies()).get('lang')?.value || 'cn'
  const isEn = lang === 'en'

  // 一级菜单 6 项（对齐 Cleveland Clinic 5-7 项 + 下拉分组）
  const nav: NavItem[] = [
    {
      href: '/rights',
      label: '健康管理',
      labelEn: 'Health Plans',
      children: [
        { href: '/rights', label: '慢病权益包', labelEn: 'Chronic Care Plans' },
        { href: '/smart-health', label: '数智家医', labelEn: 'Smart Health' },
        { href: '/pairings', label: '处方药配对', labelEn: 'Drug Pairings' },
      ],
    },
    {
      href: '/services',
      label: '服务',
      labelEn: 'Services',
      children: [
        { href: '/services', label: '服务总览', labelEn: 'Overview' },
        { href: '/services/teleconsultation', label: '远程问诊', labelEn: 'Teleconsultation' },
        { href: '/services/drug-registration-hk', label: '药品注册', labelEn: 'Drug Registration' },
        { href: '/services/health-app', label: '健康App', labelEn: 'Health App' },
        { href: '/services/pharmacy-delivery', label: '药房配送', labelEn: 'Pharmacy Delivery' },
        { href: '/services/b2b', label: 'B2B合作', labelEn: 'B2B' },
      ],
    },
    {
      href: '/medical-aesthetics',
      label: '医美中心',
      labelEn: 'Aesthetics',
    },
    {
      href: '/pharmacy',
      label: '药品中心',
      labelEn: 'Pharmacy',
      children: [
        { href: '/pharmacy', label: '药品中心', labelEn: 'Overview' },
        { href: '/pharmacy/prescription', label: '处方药', labelEn: 'Prescription' },
        { href: '/pharmacy/supplements', label: '保健品', labelEn: 'Supplements' },
        { href: '/pharmacy/categories', label: '药品分类', labelEn: 'Categories' },
      ],
    },
    {
      href: '/health-info',
      label: '健康资讯',
      labelEn: 'Health Info',
      children: [
        { href: '/health-info', label: '资讯总览', labelEn: 'Overview' },
        { href: '/health-info/news', label: '健康资讯', labelEn: 'News' },
        { href: '/health-info/policy', label: '政策法规', labelEn: 'Policy' },
        { href: '/health-info/knowledge', label: '健康知识', labelEn: 'Knowledge' },
      ],
    },
    {
      href: '/about',
      label: '关于我们',
      labelEn: 'About Us',
      children: [
        { href: '/about', label: '公司简介', labelEn: 'Company' },
        { href: '/platform', label: '平台介绍', labelEn: 'Platform' },
        { href: '/about/milestones', label: '发展历程', labelEn: 'Milestones' },
        { href: '/team', label: '专业团队', labelEn: 'Team' },
        { href: '/about/compliance-credentials', label: '资质证书', labelEn: 'Credentials' },
        { href: '/about/csr', label: '社会责任', labelEn: 'CSR' },
      ],
    },
    { href: '/partners', label: '合作伙伴', labelEn: 'Partners' },
  ]

  // 语言映射
  const links = nav.map((item) => ({
    href: item.href,
    label: isEn ? item.labelEn : item.label,
    children: item.children?.map((c) => ({
      href: c.href,
      label: isEn ? c.labelEn : c.label,
    })),
  }))

  return <NavbarClient siteName={siteName} navLinks={links} logoUrl={settings?.logoUrl || ''} />
}
