import Link from 'next/link'

interface Props {
  title: string
  titleEn?: string | null
  description?: string | null
  imageUrl?: string | null
  href: string
}

// 服务卡片（对齐世界顶级官网：图标深蓝底 + hover 上浮 + hover 金色 + 底部箭头）
export default function ServiceCard({ title, titleEn, description, imageUrl, href }: Props) {
  return (
    <Link
      href={href}
      className="group h-full bg-white rounded-2xl border border-gray-100 p-6 hover:shadow-xl hover:border-[var(--brand-gold)]/40 hover:-translate-y-1 transition-all duration-300 flex flex-col"
    >
      {imageUrl && (
        <div className="w-14 h-14 mb-5 rounded-xl bg-[var(--brand-navy)] flex items-center justify-center overflow-hidden group-hover:bg-[var(--brand-gold)] transition-colors duration-300">
          <img loading="lazy" decoding="async" src={imageUrl} alt={title} className="w-8 h-8 object-contain" />
        </div>
      )}
      <h3 className="text-lg font-bold text-[var(--brand-navy)] mb-1 group-hover:text-brand-navy-soft transition-colors">
        {title}
      </h3>
      {titleEn && <p className="text-xs text-gray-400 mb-2 tracking-wide uppercase">{titleEn}</p>}
      {description && <p className="text-sm text-gray-500 leading-relaxed line-clamp-2 flex-1">{description}</p>}
      <span className="mt-4 inline-flex items-center gap-1 text-sm font-semibold text-[var(--brand-gold)]">
        了解详情 <span className="group-hover:translate-x-1 transition-transform">→</span>
      </span>
    </Link>
  )
}
