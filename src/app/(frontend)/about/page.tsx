export const dynamic = 'force-dynamic'

import prisma from '@/lib/prisma'
import AboutTabs from '@/components/frontend/AboutTabs'

export default async function AboutPage() {
  const settings = await prisma.siteSettings.findFirst()

  return (
    <div>
      <section className="bg-gradient-to-br from-[#0A2647] to-[#0d3060] text-white py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <h1 className="text-4xl font-bold mb-3">公司简介</h1>
          <p className="text-gray-300">关于大湾区生命科技</p>
        </div>
      </section>
      <AboutTabs current="company" />
      <section className="py-16">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="prose max-w-none text-gray-600 whitespace-pre-wrap leading-relaxed">
            {settings?.aboutIntro || '公司简介内容待补充。'}
          </div>
        </div>
      </section>
    </div>
  )
}
