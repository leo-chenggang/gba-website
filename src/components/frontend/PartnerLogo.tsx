import prisma from '@/lib/prisma'
import Image from 'next/image'
import { Handshake } from 'lucide-react'
import { normalizeUrl } from '@/lib/url'

export default async function PartnerLogo() {
  const partners = await prisma.partner.findMany({
    where: { isActive: true },
    orderBy: { sortOrder: 'asc' },
  })

  if (partners.length === 0) return null

  return (
    <section className="py-16 bg-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-10">
          <h2 className="text-2xl font-bold text-[var(--brand-navy)] mb-2">合作伙伴</h2>
          <p className="text-gray-500 text-sm">携手共建大湾区医疗生态</p>
        </div>
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
          {partners.map((p) => {
            const content = (
              <div key={p.id} className="flex flex-col items-center p-4 bg-gray-50 rounded-xl hover:shadow-md transition-shadow">
                {p.logoUrl ? (
                  <Image loading="lazy" src={p.logoUrl} alt={p.name} width={96} height={48} className="h-12 w-auto mb-2 object-contain" />
                ) : (
                  <div className="h-12 flex items-center justify-center text-gray-300 mb-2"><Handshake className="w-8 h-8" /></div>
                )}
                <span className="text-xs text-gray-600 text-center">{p.name}</span>
              </div>
            )
            return p.websiteUrl ? (
              <a key={p.id} href={normalizeUrl(p.websiteUrl)} target="_blank" rel="noopener noreferrer">
                {content}
              </a>
            ) : content
          })}
        </div>
      </div>
    </section>
  )
}
