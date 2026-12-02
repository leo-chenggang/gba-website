import prisma from '@/lib/prisma'

// 相关网站链接模块（GBALS 项目矩阵，数据驱动可扩展）
export default async function RelatedSites() {
  const sites = await prisma.relatedSite.findMany({
    where: { isActive: true },
    orderBy: { sortOrder: 'asc' },
  })

  if (sites.length === 0) return null

  return (
    <section className="py-20 bg-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-12">
          <p className="text-sm font-bold tracking-[2px] text-[#C9A84C] uppercase mb-2">GBALS 生态</p>
          <h2 className="text-3xl font-bold text-[#0A2647]">相关网站</h2>
          <p className="text-gray-500 mt-3">大灣區生命科技旗下項目矩陣</p>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {sites.map((site) => (
            <a
              key={site.id}
              href={site.url}
              target="_blank"
              rel="noopener noreferrer"
              className="group bg-white border border-gray-100 rounded-2xl p-6 transition-all hover:border-[#0A2647] hover:shadow-lg"
            >
              <p className="text-sm font-bold text-[#0A2647] tracking-wide">{site.domain}</p>
              <h3 className="text-lg font-bold text-[#0A2647] mt-1.5 group-hover:text-[#0d3060] transition-colors">
                {site.name}
              </h3>
              {site.description && (
                <p className="text-sm text-gray-500 mt-2 leading-relaxed">{site.description}</p>
              )}
              <p className="mt-4 text-sm font-semibold text-[#C9A84C]">
                访问网站 <span className="inline-block group-hover:translate-x-1 transition-transform">→</span>
              </p>
            </a>
          ))}
        </div>
      </div>
    </section>
  )
}
