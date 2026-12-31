export const revalidate = 600

import prisma from '@/lib/prisma'
import TeamCard from '@/components/frontend/TeamCard'
import TeamTabs from '@/components/frontend/TeamTabs'
import PageBanner from '@/components/frontend/PageBanner'
import AboutTabs from '@/components/frontend/AboutTabs'
import Link from 'next/link'

export default async function TeamPage() {
  const members = await prisma.teamMember.findMany({
    where: { isActive: true },
    orderBy: { sortOrder: 'asc' },
  })

  const categories = [
    { key: 'medical', label: '医疗团队', members: members.filter((m) => m.category === '医疗团队') },
    { key: 'management', label: '管理团队', members: members.filter((m) => m.category === '管理团队') },
    { key: 'advisors', label: '顾问团队', members: members.filter((m) => m.category === '顾问团队') },
  ]

  return (
    <div>
      <PageBanner title="专业团队" subtitle="Greater Bay Area Medical Experts" />

      <AboutTabs current="team" />

      <TeamTabs current="all" />

      {categories.map((cat) => (
        cat.members.length > 0 && (
          <section key={cat.key} className="py-16">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
              <div className="flex items-center justify-between mb-8">
                <h2 className="text-2xl font-bold text-[var(--brand-navy)]">{cat.label}</h2>
                <Link href={`/team/${cat.key}`} className="text-sm text-brand-blue hover:underline">
                  查看全部 →
                </Link>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                {cat.members.slice(0, 4).map((m) => (
                  <TeamCard key={m.id} name={m.name} title={m.title} category={m.category}
                    photoUrl={m.photoUrl} specialties={m.specialties} slug={m.slug} />
                ))}
              </div>
            </div>
          </section>
        )
      ))}
    </div>
  )
}