export const revalidate = 600

import prisma from '@/lib/prisma'
import TeamCard from '@/components/frontend/TeamCard'
import TeamTabs from '@/components/frontend/TeamTabs'
import AboutTabs from '@/components/frontend/AboutTabs'

export default async function ManagementTeamPage() {
  const members = await prisma.teamMember.findMany({
    where: { isActive: true, category: '管理团队' },
    orderBy: { sortOrder: 'asc' },
  })

  return (
    <div>
      <section className="bg-gradient-to-br from-[var(--brand-navy)] to-brand-navy-soft text-white py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <h1 className="text-4xl font-bold mb-3">管理团队</h1>
          <p className="text-gray-300">管理团队</p>
        </div>
      </section>
      <AboutTabs current="team" />
      <TeamTabs current="management" />
      <section className="py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {members.map((m) => (
              <TeamCard key={m.id} name={m.name} title={m.title} category={m.category}
                photoUrl={m.photoUrl} specialties={m.specialties} slug={m.slug} />
            ))}
          </div>
        </div>
      </section>
    </div>
  )
}
