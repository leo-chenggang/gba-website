export const dynamic = 'force-dynamic'

import prisma from '@/lib/prisma'
import Link from 'next/link'

export default async function PharmacyPage() {
  const products = await prisma.drugProduct.findMany({
    where: { isActive: true },
    orderBy: { sortOrder: 'asc' },
  })

  return (
    <div>
      <section className="bg-gradient-to-br from-[#0A2647] to-[#0d3060] text-white py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <h1 className="text-4xl font-bold mb-3">药品中心</h1>
          <p className="text-gray-300">大湾区跨境药品服务</p>
        </div>
      </section>

      <section className="py-8 bg-white border-b border-gray-100">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-wrap gap-3">
            <Link href="/pharmacy" className="px-4 py-2 bg-[#0A2647] text-white text-sm rounded-lg font-semibold">
              全部产品
            </Link>
            <Link href="/pharmacy/prescription" className="px-4 py-2 bg-gray-100 text-gray-600 text-sm rounded-lg hover:bg-gray-200">
              处方药 & 非处方药
            </Link>
            <Link href="/pharmacy/supplements" className="px-4 py-2 bg-gray-100 text-gray-600 text-sm rounded-lg hover:bg-gray-200">
              保健品 & 器械
            </Link>
          </div>
        </div>
      </section>

      <section className="py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          {products.length === 0 ? (
            <div className="text-center text-gray-400 py-12">暂无药品信息</div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {products.map((p) => (
                <div key={p.id} className="bg-white rounded-xl border border-gray-100 p-6 hover:shadow-lg transition-all flex gap-4">
                  <div className="shrink-0 w-20 h-20 bg-gray-50 rounded-xl overflow-hidden">
                    {p.imageUrl ? (
                      <img loading="lazy" src={p.imageUrl} alt={p.name} className="w-full h-full object-contain" />
                    ) : (
                      <div className="flex items-center justify-center h-full text-2xl text-gray-300">💊</div>
                    )}
                  </div>
                  <div className="flex-1 min-w-0">
                    <h3 className="font-semibold text-gray-800">{p.name}</h3>
                    {p.nameEn && <p className="text-xs text-gray-400">{p.nameEn}</p>}
                    <span className="inline-block mt-1 px-2 py-0.5 bg-[#F4F7FB] text-[#1E6FBF] text-xs rounded-full">
                      {p.category}
                    </span>
                    {p.description && (
                      <p className="text-xs text-gray-500 mt-2 line-clamp-2">{p.description}</p>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </section>
    </div>
  )
}
