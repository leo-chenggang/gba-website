import Link from 'next/link'
import prisma from '@/lib/prisma'
import { Mail, Phone, MapPin, Linkedin, MessageCircle, Facebook, Youtube, Twitter, Instagram } from 'lucide-react'

const SOCIAL_ICONS: Record<string, any> = {
  wechat: MessageCircle,
  linkedin: Linkedin,
  facebook: Facebook,
  youtube: Youtube,
  x: Twitter,
  twitter: Twitter,
  instagram: Instagram,
}

export default async function Footer() {
  const settings = await prisma.siteSettings.findFirst()
  const siteName = settings?.siteName || 'GBA Life Science'
  const sites = await prisma.relatedSite.findMany({ where: { isActive: true }, orderBy: { sortOrder: 'asc' } })
  const socials = await prisma.socialLink.findMany({ where: { isActive: true }, orderBy: { sortOrder: 'asc' } })

  const navColumns = [
    {
      title: '关于我们',
      items: [
        { label: '公司简介', href: '/about/company' },
        { label: '发展历程', href: '/about/milestones' },
        { label: '资质合规', href: '/about/compliance-credentials' },
        { label: '社会责任', href: '/about/csr' },
      ],
    },
    {
      title: '服务',
      items: [
        { label: '远程问诊', href: '/services/teleconsultation' },
        { label: '药品配送', href: '/services/pharmacy-delivery' },
        { label: '健康管理', href: '/services/health-app' },
        { label: '企业服务', href: '/services/b2b' },
      ],
    },
    {
      title: '团队',
      items: [
        { label: '医疗团队', href: '/team/medical' },
        { label: '管理团队', href: '/team/management' },
        { label: '顾问团队', href: '/team/advisors' },
      ],
    },
    {
      title: '健康资讯',
      items: [
        { label: '公司新闻', href: '/health-info/company' },
        { label: '行业动态', href: '/health-info/industry' },
        { label: '健康知识', href: '/health-info/knowledge' },
        { label: '政策法规', href: '/health-info/policy' },
      ],
    },
  ]

  return (
    <footer className="bg-[#0A2647] text-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14">
        {/* 上層：Logo + 導航列 */}
        <div className="flex flex-col lg:flex-row gap-10">
          {/* 左側：Logo + 簡介 */}
          <div className="lg:w-72 shrink-0">
            <div className="flex items-center gap-3 mb-4">
              {settings?.logoUrl ? (
                <img src={settings.logoUrl} alt={siteName} className="h-8 w-auto brightness-0 invert" />
              ) : (
                <h3 className="text-xl font-bold tracking-wide">{siteName}</h3>
              )}
            </div>
            <p className="text-sm text-gray-300 leading-relaxed mb-5">
              连接粤港澳大湾区优质医疗资源，提供跨境远程问诊、药品配送、健康管理等一站式医疗服务。
            </p>

            {/* 聯係方式 */}
            <ul className="space-y-2 text-xs text-gray-400 mb-6">
              {settings?.email && (
                <li className="flex items-center gap-2.5">
                  <Mail className="w-3.5 h-3.5 text-gray-500 shrink-0" />
                  <a href={`mailto:${settings.email}`} className="hover:text-white transition-colors break-all">
                    {settings.email}
                  </a>
                </li>
              )}
              {settings?.phone && (
                <li className="flex items-center gap-2.5">
                  <Phone className="w-3.5 h-3.5 text-gray-500 shrink-0" />
                  <span>{settings.phone}</span>
                </li>
              )}
              {settings?.address && (
                <li className="flex items-start gap-2.5">
                  <MapPin className="w-3.5 h-3.5 text-gray-500 shrink-0 mt-0.5" />
                  <span>{settings.address}</span>
                </li>
              )}
            </ul>

            {/* 社交媒體（對齊 Mayo/Cleveland footer 社交圖標） */}
            {socials.length > 0 && (
              <div className="flex flex-wrap gap-2.5">
                {socials.map((s) => {
                  const Icon = SOCIAL_ICONS[s.type] || Linkedin
                  const href = s.url || (s.type === 'wechat' ? undefined : s.account)
                  const content = (
                    <span
                      title={s.name}
                      className="flex items-center justify-center w-9 h-9 rounded-full bg-white/10 hover:bg-white/20 transition-colors cursor-pointer"
                    >
                      <Icon className="w-4.5 h-4.5" />
                    </span>
                  )
                  return href ? (
                    <a key={s.id} href={href} target="_blank" rel="noopener noreferrer" aria-label={s.name}>
                      {content}
                    </a>
                  ) : (
                    <span key={s.id} title={s.name}>
                      {content}
                    </span>
                  )
                })}
              </div>
            )}
          </div>

          {/* 右側：多列導航 */}
          <div className="flex-1 grid grid-cols-2 sm:grid-cols-4 gap-8">
            {navColumns.map((col) => (
              <div key={col.title}>
                <h4 className="text-sm font-semibold mb-4 text-gray-100 tracking-wide">
                  {col.title}
                </h4>
                <ul className="space-y-2.5">
                  {col.items.map((item) => (
                    <li key={item.href}>
                      <Link
                        href={item.href}
                        className="text-sm text-gray-400 hover:text-white transition-colors"
                      >
                        {item.label}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>

        {/* 相關網站（GBALS 生態 · 數據驅動） */}
        {sites.length > 0 && (
          <div className="mt-10 pt-6 border-t border-white/10">
            <h4 className="text-sm font-semibold mb-4 text-gray-100 tracking-wide">相关网站</h4>
            <div className="flex flex-wrap gap-x-6 gap-y-2">
              {sites.map((s) => (
                <a
                  key={s.id}
                  href={s.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-sm text-gray-400 hover:text-white transition-colors"
                >
                  {s.name} <span className="text-xs text-gray-600">({s.domain})</span>
                </a>
              ))}
            </div>
          </div>
        )}

        {/* 底層：版權 + 法律鏈接 */}
        <div className="mt-10 pt-6 border-t border-white/10 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-gray-500">
          <span>© {new Date().getFullYear()} {siteName}. All rights reserved.</span>
          <div className="flex gap-6">
            <Link href="/compliance/privacy-policy" className="hover:text-gray-300 transition-colors">
              隐私政策
            </Link>
            <Link href="/compliance/terms-of-service" className="hover:text-gray-300 transition-colors">
              服务条款
            </Link>
            <Link href="/compliance/cookie-policy" className="hover:text-gray-300 transition-colors">
              Cookie 政策
            </Link>
          </div>
        </div>

        {/* 備案號（內地網站備案） */}
        {settings?.icpNumber && (
          <div className="pt-4 text-center">
            <a
              href="https://beian.miit.gov.cn/"
              target="_blank"
              rel="noopener noreferrer"
              className="text-xs text-gray-500 hover:text-gray-300 transition-colors"
            >
              {settings.icpNumber}
            </a>
          </div>
        )}
      </div>
    </footer>
  )
}
