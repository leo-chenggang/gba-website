export const dynamic = 'force-dynamic'

import prisma from '@/lib/prisma'
import ContactForm from '@/components/frontend/ContactForm'

export default async function ContactPage() {
  const settings = await prisma.siteSettings.findFirst()

  return (
    <div>
      <section className="bg-gradient-to-br from-[#0A2647] to-[#0d3060] text-white py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <h1 className="text-4xl font-bold mb-3">联系我们</h1>
          <p className="text-gray-300">期待与您沟通</p>
        </div>
      </section>

      <section className="py-16">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            {/* 联系方式 */}
            <div className="bg-white rounded-xl border border-gray-100 p-8">
              <h2 className="text-xl font-bold text-[#0A2647] mb-6">联系方式</h2>
              <ul className="space-y-4 text-sm text-gray-600">
                {settings?.email && (
                  <li className="flex gap-3">
                    <span className="shrink-0">📧</span>
                    <div>
                      <a href={`mailto:${settings.email}`} className="text-[#1E6FBF] hover:underline break-all">
                        {settings.email}
                      </a>
                      <p className="text-xs text-gray-400 mt-1">
                        点击邮箱可直接发邮件
                      </p>
                    </div>
                  </li>
                )}
                {settings?.phone && (
                  <li className="flex gap-3">
                    <span className="shrink-0">📞</span>
                    <span>{settings.phone}</span>
                  </li>
                )}
                {settings?.address && (
                  <li className="flex gap-3">
                    <span className="shrink-0">📍</span>
                    <span>{settings.address}</span>
                  </li>
                )}
                {settings?.weChat && (
                  <li className="flex gap-3">
                    <span className="shrink-0">💬</span>
                    <span>微信：{settings.weChat}</span>
                  </li>
                )}
              </ul>
            </div>

            {/* 表單 */}
            <ContactForm email={settings?.email || ''} />
          </div>
        </div>
      </section>
    </div>
  )
}
