export const revalidate = 3600

import prisma from '@/lib/prisma'
import AboutTabs from '@/components/frontend/AboutTabs'

export default async function MilestonesPage() {
  const settings = await prisma.siteSettings.findFirst()
  const raw = settings?.aboutMilestones || ''

  // 嘗試 JSON，失敗則當純文字顯示
  let milestones: { year: string; title: string; desc: string }[] = []
  let plainText = ''
  try {
    const parsed = JSON.parse(raw)
    if (Array.isArray(parsed)) milestones = parsed
    else plainText = raw
  } catch {
    plainText = raw
  }

  return (
    <div>
      <section className="bg-gradient-to-br from-[var(--brand-navy)] to-brand-navy-soft text-white py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <h1 className="text-4xl font-bold mb-3">发展历程</h1>
          <p className="text-gray-300">一路走来的里程碑</p>
        </div>
      </section>
      <AboutTabs current="milestones" />
      <section className="py-16">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          {milestones.length > 0 ? (
            <div className="space-y-6">
              {milestones.map((m, i) => (
                <div key={i} className="flex gap-6">
                  <div className="shrink-0 w-24 text-right">
                    <span className="text-[var(--brand-gold)] font-bold text-lg">{m.year}</span>
                  </div>
                  <div className="flex-1 pb-6 border-l-2 border-[var(--brand-gold)]/30 pl-6">
                    <h3 className="font-semibold text-gray-800 text-lg">{m.title}</h3>
                    <p className="text-sm text-gray-500 mt-1">{m.desc}</p>
                  </div>
                </div>
              ))}
            </div>
          ) : plainText ? (
            <div className="prose max-w-none text-gray-600 whitespace-pre-wrap leading-relaxed">
              {plainText}
            </div>
          ) : (
            <div className="text-center text-gray-400 py-12">
              <p className="text-4xl mb-4">📅</p>
              <p>内容完善中</p>
            </div>
          )}
        </div>
      </section>
    </div>
  )
}
