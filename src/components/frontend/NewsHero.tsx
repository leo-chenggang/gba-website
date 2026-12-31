import Link from 'next/link'
import Image from 'next/image'

export type HeroArticle = {
  title: string
  summary?: string | null
  coverImageUrl?: string | null
  category: string
  slug: string
  publishedAt?: string | null
}

export default function NewsHero({ feature, highlights }: { feature?: HeroArticle; highlights: HeroArticle[] }) {
  if (!feature) return null
  return (
    <div className="grid lg:grid-cols-[65%_35%] gap-5">
      {/* 主推大图卡 */}
      <Link href={`/health-info/news/${feature.slug}`} className="group relative rounded-2xl overflow-hidden bg-clinical-navy aspect-[16/9] lg:aspect-auto lg:min-h-[380px]">
        {feature.coverImageUrl ? (
          <Image src={feature.coverImageUrl} alt={feature.title} fill sizes="(max-width: 768px) 100vw, 65vw" className="object-cover group-hover:scale-105 transition-transform duration-500" />
        ) : (
          <div className="w-full h-full bg-gradient-to-br from-clinical-navy to-brand-navy-soft" />
        )}
        <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/30 to-transparent" />
        <div className="absolute bottom-0 inset-x-0 p-6">
          <span className="inline-block px-2.5 py-1 bg-clinical-teal text-white text-xs rounded-full mb-3">{feature.category}</span>
          <h2 className="text-xl sm:text-2xl font-bold text-white leading-snug group-hover:underline">{feature.title}</h2>
          {feature.summary && <p className="text-sm text-white/80 mt-2 line-clamp-2">{feature.summary}</p>}
        </div>
      </Link>

      {/* 右侧 3 条快讯 */}
      <div className="flex flex-col gap-3">
        {highlights.slice(0, 3).map((h, i) => (
          <Link key={h.slug} href={`/health-info/news/${h.slug}`} className="group flex items-center gap-3 rounded-xl border border-gray-100 p-3 hover:border-clinical-teal/40 transition-colors flex-1 bg-white">
            <span className="shrink-0 w-8 h-8 rounded-lg bg-[#F0F9F8] text-clinical-teal text-sm font-bold flex items-center justify-center">{i + 1}</span>
            <div className="min-w-0">
              <span className="text-[11px] text-clinical-teal font-semibold">{h.category}</span>
              <p className="text-sm font-semibold text-clinical-navy leading-snug line-clamp-2 group-hover:text-clinical-teal transition-colors">{h.title}</p>
            </div>
          </Link>
        ))}
      </div>
    </div>
  )
}
