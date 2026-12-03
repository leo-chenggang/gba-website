export const revalidate = 3600

import prisma from '@/lib/prisma'
import ContactForm from '@/components/frontend/ContactForm'
import PageBanner from '@/components/frontend/PageBanner'
import { Mail, Phone, MapPin, MessageCircle, Linkedin, Facebook, Youtube, Twitter, Instagram } from 'lucide-react'

const SOCIAL_ICONS: Record<string, any> = {
  wechat: MessageCircle,
  linkedin: Linkedin,
  facebook: Facebook,
  youtube: Youtube,
  x: Twitter,
  twitter: Twitter,
  instagram: Instagram,
}

export default async function ContactPage() {
  const settings = await prisma.siteSettings.findFirst()
  const socials = await prisma.socialLink.findMany({ where: { isActive: true }, orderBy: { sortOrder: 'asc' } })

  return (
    <div>
      <PageBanner title="联系我们" subtitle="Get in Touch" />

      <section className="py-16">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            {/* 联系方式 */}
            <div className="bg-white rounded-xl border border-gray-100 p-8">
              <h2 className="text-xl font-bold text-[#0A2647] mb-6">联系方式</h2>
              <ul className="space-y-4 text-sm text-gray-600">
                {settings?.email && (
                  <li className="flex gap-3">
                    <Mail className="w-5 h-5 text-[#1B6CA8] shrink-0" />
                    <div>
                      <a href={`mailto:${settings.email}`} className="text-[#1B6CA8] hover:underline break-all">
                        {settings.email}
                      </a>
                      <p className="text-xs text-gray-400 mt-1">点击邮箱可直接发邮件</p>
                    </div>
                  </li>
                )}
                {settings?.phone && (
                  <li className="flex gap-3">
                    <Phone className="w-5 h-5 text-[#1B6CA8] shrink-0" />
                    <span>{settings.phone}</span>
                  </li>
                )}
                {settings?.address && (
                  <li className="flex gap-3">
                    <MapPin className="w-5 h-5 text-[#1B6CA8] shrink-0" />
                    <span>{settings.address}</span>
                  </li>
                )}
                {settings?.weChat && (
                  <li className="flex gap-3">
                    <MessageCircle className="w-5 h-5 text-[#07C160] shrink-0" />
                    <span>微信：{settings.weChat}</span>
                  </li>
                )}
              </ul>

              {/* 社交媒体（多链接，含团队个人 LinkedIn） */}
              {socials.length > 0 && (
                <div className="mt-8 pt-6 border-t border-gray-100">
                  <h3 className="text-sm font-semibold text-gray-700 mb-4">关注我们</h3>
                  <div className="flex flex-wrap gap-3">
                    {socials.map((s) => {
                      const Icon = SOCIAL_ICONS[s.type] || Linkedin
                      const href = s.url || undefined
                      const content = (
                        <span className="flex items-center gap-2 px-3 py-2 rounded-lg border border-gray-100 hover:border-gray-200 hover:bg-gray-50 transition-colors">
                          <Icon className="w-4 h-4 text-[#1B6CA8]" />
                          <span className="text-xs text-gray-600">{s.name}</span>
                        </span>
                      )
                      return href ? (
                        <a key={s.id} href={href} target="_blank" rel="noopener noreferrer">{content}</a>
                      ) : (
                        <span key={s.id}>{content}</span>
                      )
                    })}
                  </div>
                </div>
              )}
            </div>

            {/* 表單 */}
            <ContactForm email={settings?.email || ''} />
          </div>
        </div>
      </section>
    </div>
  )
}
