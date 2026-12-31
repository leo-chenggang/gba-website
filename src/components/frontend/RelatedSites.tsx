import prisma from '@/lib/prisma'
import { normalizeUrl } from '@/lib/url'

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
          <p className="text-sm font-bold tracking-[2px] text-[var(--brand-gold)] uppercase mb-2">GBALS 生态</p>
          <h2 className="text-3xl font-bold text-[var(--brand-navy)]">相关网站</h2>
          <p className="text-gray-500 mt-3">大灣區生命科技旗下項目矩陣</p>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {sites.map((site) => (
            <a
              key={site.id}
              href={normalizeUrl(site.url)}
              target="_blank"
              rel="noopener noreferrer"
              className="group bg-white border border-gray-100 rounded-2xl p-6 transition-all hover:border-[var(--brand-navy)] hover:shadow-lg flex flex-col"
            >
              {/* 站點 logo + 名稱 + 英文名（字段三对照：nameEn 前台同步显示） */}
              <div className="flex items-center gap-4 mb-4">
                <div className="w-14 h-14 rounded-xl overflow-hidden bg-[var(--brand-navy)] flex items-center justify-center shrink-0 group-hover:scale-105 transition-transform">
                  {site.logoUrl ? (
                    <img src={site.logoUrl} alt={site.name} className="w-full h-full object-contain" />
                  ) : (
                    <span className="text-white font-bold text-2xl">{site.name.charAt(0)}</span>
                  )}
                </div>
                <div className="min-w-0">
                  <h3 className="text-lg font-bold text-[var(--brand-navy)] group-hover:text-brand-navy-soft transition-colors leading-snug">
                    {site.name}
                  </h3>
                  {site.nameEn && (
                    <p className="text-xs text-gray-400 mt-0.5 tracking-wide uppercase">{site.nameEn}</p>
                  )}
                </div>
              </div>
              <p className="text-xs font-bold text-[var(--brand-gold)] tracking-wide">{site.domain}</p>
              {site.description && (
                <p className="text-sm text-gray-500 mt-2 leading-relaxed flex-1">{site.description}</p>
              )}
              <p className="mt-4 text-sm font-semibold text-[var(--brand-gold)]">
                访问网站 <span className="inline-block group-hover:translate-x-1 transition-transform">→</span>
              </p>
            </a>
          ))}
        </div>
      </div>
    </section>
  )
}
