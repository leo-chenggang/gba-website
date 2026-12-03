import prisma from '@/lib/prisma'

export default async function StatsCounter() {
  const [teamCount, drugCount, partnerCount, serviceCount] = await Promise.all([
    prisma.teamMember.count({ where: { isActive: true } }),
    prisma.hkfcpProduct.count({ where: { inStock: true } }),
    prisma.partner.count({ where: { isActive: true } }),
    prisma.serviceSection.count(),
  ])

  const stats = [
    { value: teamCount, label: '医疗专家' },
    { value: drugCount, label: '香港药品' },
    { value: partnerCount, label: '合作伙伴' },
    { value: serviceCount, label: '服务板块' },
  ]

  return (
    <section className="py-16 bg-[#F4F7FB]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
          {stats.map((s) => (
            <div key={s.label} className="text-center">
              <p className="text-4xl font-bold text-[#0A2647] mb-2">{s.value}</p>
              <p className="text-sm text-gray-500">{s.label}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}