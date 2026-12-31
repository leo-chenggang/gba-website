export const revalidate = 3600

import prisma from '@/lib/prisma'
import AboutTabs from '@/components/frontend/AboutTabs'
import CredentialGallery from '@/components/frontend/CredentialGallery'

export default async function CredentialsPage() {
  const settings = await prisma.siteSettings.findFirst()
  const credentials: { name: string; imageUrl?: string }[] = (() => {
    try { return JSON.parse(settings?.aboutCredentials || '[]') }
    catch { return [] }
  })()

  return (
    <div>
      <section className="bg-gradient-to-br from-[var(--brand-navy)] to-brand-navy-soft text-white py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <h1 className="text-4xl font-bold mb-3">资质证书</h1>
          <p className="text-gray-300">合规经营，值得信赖</p>
        </div>
      </section>
      <AboutTabs current="credentials" />
      <section className="py-16">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          {credentials.length === 0 ? (
            <div className="text-center text-gray-400 py-12">暂无证书信息</div>
          ) : (
            <CredentialGallery credentials={credentials} />
          )}
        </div>
      </section>
    </div>
  )
}
