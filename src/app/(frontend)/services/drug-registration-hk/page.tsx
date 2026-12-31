export const revalidate = 300

import prisma from '@/lib/prisma'
import { notFound } from 'next/navigation'
import ServiceTabs from '@/components/frontend/ServiceTabs'

export default async function ServiceDetailPage() {
  const service = await prisma.serviceSection.findUnique({ where: { key: 'drug-registration-hk' } })
  if (!service) notFound()

  return (
    <div>
      <section className="bg-gradient-to-br from-[var(--brand-navy)] to-brand-navy-soft text-white py-16">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <h1 className="text-4xl font-bold mb-3">{service.title}</h1>
          {service.titleEn && <p className="text-gray-300">{service.titleEn}</p>}
        </div>
      </section>
      <ServiceTabs current="drug-registration-hk" />
      <section className="py-16">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          {service.imageUrl && (
            <img loading="lazy" decoding="async" src={service.imageUrl} alt={service.title} className="w-full rounded-xl mb-8 max-h-80 object-contain" />
          )}
          <div className="prose max-w-none text-gray-600 leading-relaxed whitespace-pre-wrap">
            {service.description || '内容完善中。'}
          </div>
        </div>
      </section>
    </div>
  )
}