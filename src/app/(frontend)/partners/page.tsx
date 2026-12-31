export const revalidate = 3600

import prisma from '@/lib/prisma'
import Image from 'next/image'
import Link from 'next/link'
import { Handshake } from 'lucide-react'
import { normalizeUrl } from '@/lib/url'
import PageBanner from '@/components/frontend/PageBanner'

export default async function PartnersPage() {
  const partners = await prisma.partner.findMany({
    where: { isActive: true },
    orderBy: { sortOrder: 'asc' },
  })

  return (
    <div>
      <PageBanner title="合作伙伴" subtitle="Building the GBA Healthcare Ecosystem" />

      <section className="py-8 bg-white border-b border-gray-100">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-wrap gap-3">
            <Link href="/partners" className="px-4 py-2 bg-[var(--brand-navy)] text-white text-sm rounded-lg font-semibold">
              全部伙伴
            </Link>
            <Link href="/partners/medical" className="px-4 py-2 bg-gray-100 text-gray-600 text-sm rounded-lg hover:bg-gray-200">
              医疗机构
            </Link>
            <Link href="/partners/industry" className="px-4 py-2 bg-gray-100 text-gray-600 text-sm rounded-lg hover:bg-gray-200">
              行业机构
            </Link>
          </div>
        </div>
      </section>

      <section className="py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          {partners.length === 0 ? (
            <div className="text-center text-gray-400 py-12">暂无合作伙伴</div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {partners.map((p) => {
                const card = (
                  <div key={p.id} className="bg-white rounded-xl border border-gray-100 p-6 hover:shadow-lg transition-all text-center">
                    {p.logoUrl ? (
                      <Image loading="lazy" src={p.logoUrl} alt={p.name} width={96} height={64} className="h-16 w-auto mx-auto mb-3 object-contain" />
                    ) : (
                      <div className="h-16 flex items-center justify-center text-gray-300 mb-3"><Handshake className="w-8 h-8" /></div>
                    )}
                    <h3 className="font-semibold text-gray-800">{p.name}</h3>
                    <p className="text-xs text-brand-blue mt-1">{p.category}</p>
                  </div>
                )
                return p.websiteUrl ? (
                  <a key={p.id} href={normalizeUrl(p.websiteUrl)} target="_blank" rel="noopener noreferrer">{card}</a>
                ) : card
              })}
            </div>
          )}
        </div>
      </section>
    </div>
  )
}
