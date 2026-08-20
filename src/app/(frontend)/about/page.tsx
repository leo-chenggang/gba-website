export const revalidate = 3600

import prisma from '@/lib/prisma'
import AboutTabs from '@/components/frontend/AboutTabs'
import PageBanner from '@/components/frontend/PageBanner'

export default async function AboutPage() {
  const settings = await prisma.siteSettings.findFirst()

  return (
    <div>
      <PageBanner title="关于我们" subtitle="About Greater Bay Area Life Science" />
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
