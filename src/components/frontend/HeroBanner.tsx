import Link from 'next/link'
import prisma from '@/lib/prisma'

export default async function HeroBanner() {
  const banners = await prisma.heroBanner.findMany({
    where: { isActive: true },
    orderBy: { sortOrder: 'asc' },
  })

  if (banners.length === 0) {
    return (
      <section className="relative bg-gradient-to-br from-[#0A2647] to-[#0d3060] text-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 lg:py-28">
          <div className="max-w-3xl">
            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-bold leading-tight mb-6">
              连接大湾区<br />
              <span className="text-[#C9A84C]">优质医疗资源</span>
            </h1>
            <p className="text-lg sm:text-xl text-gray-200 mb-8 leading-relaxed">
              为大湾区居民提供香港医生线上问诊、香港原厂药品合规直送，不出境即享香港优质医疗
            </p>
            <div className="flex flex-wrap gap-4">
              <Link href="/services" className="px-6 py-3 bg-[#C9A84C] text-[#0A2647] font-semibold rounded-lg hover:bg-[#d4b55a]">了解服务</Link>
              <Link href="/contact" className="px-6 py-3 border border-white/30 text-white font-semibold rounded-lg hover:bg-white/10">联系我们</Link>
            </div>
          </div>
        </div>
        <div className="absolute bottom-0 left-0 right-0 h-16 bg-gradient-to-t from-white to-transparent" />
      </section>
    )
  }

  // 選第一張有圖的 Banner，都沒圖則選第一張
  const b = banners.find((b) => b.imageUrl) || banners[0]
  return (
    <section className="relative bg-gradient-to-br from-[#0A2647] to-[#0d3060] text-white overflow-hidden">
      {/* 背景图片 */}
      {b.imageUrl && (
        <div className="absolute inset-0 opacity-30">
          <img loading="lazy" decoding="async" src={b.imageUrl} alt="" className="w-full h-full object-cover" />
        </div>
      )}
      <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 lg:py-28">
        <div className="max-w-3xl">
          <h1 className="text-4xl sm:text-5xl lg:text-6xl font-bold leading-tight mb-6">
            {b.title}
          </h1>
          {b.subtitle && (
            <p className="text-lg sm:text-xl text-gray-200 mb-8 leading-relaxed">{b.subtitle}</p>
          )}
          <div className="flex flex-wrap gap-4">
            {b.linkUrl ? (
              <Link href={b.linkUrl} className="px-6 py-3 bg-[#C9A84C] text-[#0A2647] font-semibold rounded-lg hover:bg-[#d4b55a]">
                了解更多
              </Link>
            ) : (
              <>
                <Link href="/services" className="px-6 py-3 bg-[#C9A84C] text-[#0A2647] font-semibold rounded-lg hover:bg-[#d4b55a]">了解服务</Link>
                <Link href="/contact" className="px-6 py-3 border border-white/30 text-white font-semibold rounded-lg hover:bg-white/10">联系我们</Link>
              </>
            )}
          </div>
        </div>
      </div>
      <div className="absolute bottom-0 left-0 right-0 h-16 bg-gradient-to-t from-white to-transparent" />
    </section>
  )
}
