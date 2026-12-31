export const revalidate = 3600

import prisma from '@/lib/prisma'
import AboutTabs from '@/components/frontend/AboutTabs'

export default async function CSRPage() {
  const settings = await prisma.siteSettings.findFirst()

  return (
    <div>
      <section className="bg-gradient-to-br from-[var(--brand-navy)] to-brand-navy-soft text-white py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <h1 className="text-4xl font-bold mb-3">社会责任</h1>
          <p className="text-gray-300">践行企业社会责任</p>
        </div>
      </section>
      <AboutTabs current="csr" />
      <section className="py-16">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          {settings?.aboutCSR ? (
            <div className="prose max-w-none text-gray-600 whitespace-pre-wrap leading-relaxed">
              {settings.aboutCSR}
            </div>
          ) : (
            <div className="text-center text-gray-400 py-12">
              <p className="text-4xl mb-4">🌱</p>
              <p>内容完善中</p>
            </div>
          )}
        </div>
      </section>
    </div>
  )
}
