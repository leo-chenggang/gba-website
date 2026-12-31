export const revalidate = 600

import type { Metadata } from 'next'
import prisma from '@/lib/prisma'
import { notFound } from 'next/navigation'
import TeamTabs from '@/components/frontend/TeamTabs'
import AboutTabs from '@/components/frontend/AboutTabs'
import { buildAlternates, excerpt } from '@/lib/seo/metadata'

// 06 §一：动态 generateMetadata + canonical/hreflang
export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params
  const member = await prisma.teamMember.findUnique({
    where: { slug },
    select: { name: true, title: true, bio: true, photoUrl: true },
  })
  if (!member) {
    return { title: '专家团队 | 港壹医' }
  }
  const desc = excerpt(member.bio, 150)
  return {
    title: `${member.name} - ${member.title} | 港壹医专家团队`,
    description: desc,
    alternates: buildAlternates(`/team/management/${slug}`),
    openGraph: {
      title: `${member.name} - ${member.title} | 港壹医专家团队`,
      description: desc,
      images: member.photoUrl ? [member.photoUrl] : undefined,
    },
  }
}

export default async function TeamDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>
}) {
  const { slug } = await params
  const member = await prisma.teamMember.findUnique({ where: { slug } })
  if (!member) notFound()

  const catMap: Record<string, string> = { '医疗团队': 'medical', '管理团队': 'management', '顾问团队': 'advisors' }

  return (
    <div>
      <section className="bg-gradient-to-br from-[var(--brand-navy)] to-brand-navy-soft text-white py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <h1 className="text-4xl font-bold mb-3">{member.name}</h1>
          <p className="text-gray-300">{member.title}</p>
        </div>
      </section>

      <AboutTabs current="team" />
      <TeamTabs current={catMap[member.category] || 'all'} />

      <section className="py-16">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row gap-8">
            <div className="shrink-0">
              <div className="w-48 h-48 rounded-2xl bg-gray-100 overflow-hidden flex items-center justify-center">
                {member.photoUrl ? (
                  <img loading="lazy" decoding="async" src={member.photoUrl} alt={member.name} className="max-w-full max-h-full object-contain" />
                ) : (
                  <div className="flex items-center justify-center h-full text-gray-400 text-6xl">👤</div>
                )}
              </div>
            </div>
            <div className="flex-1">
              {member.nameEn && <p className="text-sm text-gray-400 mb-2">{member.nameEn}</p>}
              {member.titleEn && <p className="text-sm text-gray-400 mb-2">{member.titleEn}</p>}
              {member.specialties && (
                <div className="mb-4">
                  <h3 className="text-sm font-semibold text-gray-700 mb-2">专长</h3>
                  <div className="flex flex-wrap gap-2">
                    {member.specialties.split(',').map((s) => (
                      <span key={s} className="px-3 py-1 bg-[#F4F7FB] text-brand-blue text-sm rounded-full">{s.trim()}</span>
                    ))}
                  </div>
                </div>
              )}
              {member.bio && (
                <div>
                  <h3 className="text-sm font-semibold text-gray-700 mb-2">简介</h3>
                  <p className="text-gray-600 leading-relaxed whitespace-pre-wrap">{member.bio}</p>
                </div>
              )}
            </div>
          </div>
        </div>
      </section>
    </div>
  )
}