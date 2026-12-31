import Link from 'next/link'
import prisma from '@/lib/prisma'
import { cookies } from 'next/headers'
import { Mail, Phone, MapPin } from 'lucide-react'
import { normalizeUrl } from '@/lib/url'
import SocialLinks from './SocialLinks'
import { resolveSession } from '@/lib/gate/auth-server'
import { formatCoBrandText } from '@/lib/cobrand'
import { isCny2027Active } from '@/lib/config/festivals'

export default async function Footer() {
  const settings = await prisma.siteSettings.findFirst()

  // P3_02 三方联名：读机构码会话 → 机构名（无会话则回退双背书）
  const pgCookieName = process.env.NODE_ENV === 'production' ? '__Host-gbals_pg' : 'gbals_pg_dev'
  const pgToken = (await cookies()).get(pgCookieName)?.value
  let coBrandName: string | null = null
  if (pgToken) {
    const session = await resolveSession(pgToken)
    if (session?.coBrandEnabled && session.orgName) coBrandName = session.orgName
  }
  const siteName = settings?.siteName || '港壹医 · 大湾区生命科技有限公司'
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
    <footer className="bg-[var(--brand-navy)] text-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14">
        {/* 上層：Logo + 導航列 */}
        <div className="flex flex-col lg:flex-row gap-10">
          {/* 左側：Logo + 簡介 */}
          <div className="lg:w-72 shrink-0">
            <div className="flex items-center gap-2.5 mb-4">
              <img src="/uploads/logo/gangyi-mark.svg" alt={siteName} className="h-8 w-8 shrink-0" />
              <span className="text-lg font-bold text-white leading-tight whitespace-nowrap">{siteName}</span>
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
              <SocialLinks links={socials} variant="footer" />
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
                  href={normalizeUrl(s.url)}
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

        {/* P3_02 触点8：三方联名法务条 */}
        <div className="mt-8 pt-6 border-t border-white/10 text-center">
          <p className="text-sm text-gray-300">联合呈现：{formatCoBrandText(coBrandName)}</p>
        </div>

        {/* 底層：版權 + 法律鏈接 */}
        <div className="mt-10 pt-6 border-t border-white/10 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-gray-500">
          <div className="flex flex-col gap-1">
            <span>© {new Date().getFullYear()} {siteName}. All rights reserved.</span>
            <span className="text-gray-600">本权益服务由港壹医 · 大湾区生命科技有限公司提供；药品由香港持牌药房凭香港注册医生处方与药剂师审核配发。</span>
            {isCny2027Active() && (
              <span className="text-[#D4AF37]">恭祝丁未羊年安康吉祥</span>
            )}
          </div>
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
