import prisma from '@/lib/prisma'
import HeroBanner from '@/components/frontend/HeroBanner'
import StatsCounter from '@/components/frontend/StatsCounter'
import ServiceCard from '@/components/frontend/ServiceCard'
import PartnerLogo from '@/components/frontend/PartnerLogo'
import DrugComparisonTable from '@/components/frontend/DrugComparisonTable'
import ProductSearch from '@/components/frontend/ProductSearch'

export const revalidate = 30

export default async function HomePage() {
  const services = await prisma.serviceSection.findMany({
    orderBy: { id: 'asc' },
  })

  return (
    <>
      <HeroBanner />

      <DrugComparisonTable />
      <ProductSearch />

      <StatsCounter />

      <section className="py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold text-[#0A2647] mb-3">我们的服务</h2>
            <p className="text-gray-500">覆盖跨境医疗全流程</p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {services.map((s) => (
              <ServiceCard
                key={s.key}
                title={s.title}
                titleEn={s.titleEn}
                description={s.description}
                imageUrl={s.imageUrl}
                href={`/services/${s.key}`}
              />
            ))}
          </div>
        </div>
      </section>

      <PartnerLogo />
    </>
  )
}