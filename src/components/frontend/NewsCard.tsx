'use client'

import { useState } from 'react'
import Link from 'next/link'
import Image from 'next/image'
import { Newspaper } from 'lucide-react'

interface Props {
  title: string
  summary?: string | null
  coverImageUrl?: string | null
  category: string
  publishedAt: string | null
  slug: string
  readingMinutes?: number | null
  medicalReviewer?: string | null
  cardLayoutType?: string | null
}

export default function NewsCard({ title, summary, coverImageUrl, category, publishedAt, slug, readingMinutes, medicalReviewer, cardLayoutType }: Props) {
  const [imgError, setImgError] = useState(false)

  return (
    <Link
      href={`/health-info/news/${slug}`}
      className={`group bg-white rounded-xl border border-gray-100 overflow-hidden hover:shadow-lg hover:border-[var(--brand-gold)]/30 transition-all ${
        cardLayoutType === 'big' ? 'md:col-span-2' : ''
      }`}
    >
      <div className={`relative bg-gray-50 overflow-hidden ${cardLayoutType === 'big' ? 'h-64 md:h-72' : 'h-48'}`}>
        {coverImageUrl && !imgError ? (
          <Image src={coverImageUrl} alt={title} fill sizes="(max-width: 768px) 100vw, 33vw"
            onError={() => setImgError(true)}
            className="object-cover group-hover:scale-105 transition-transform duration-300" />
        ) : (
          <div className="w-full h-full flex items-center justify-center">
            <Newspaper className="w-8 h-8 text-gray-300" />
          </div>
        )}
        {cardLayoutType === 'video' && (
          <span className="absolute inset-0 flex items-center justify-center">
            <span className="w-12 h-12 rounded-full bg-black/60 text-white flex items-center justify-center">▶</span>
          </span>
        )}
      </div>
      <div className="p-5">
        <div className="flex items-center gap-2 mb-2">
          <span className="px-2 py-0.5 bg-[#F4F7FB] text-brand-blue text-xs rounded-full">{category}</span>
          {publishedAt && (
            <span className="text-xs text-gray-400">
              {new Date(publishedAt).toLocaleDateString('zh-CN')}
            </span>
          )}
        </div>
        <h3 className="font-semibold text-gray-800 mb-2 group-hover:text-[var(--brand-navy)] transition-colors line-clamp-2">
          {title}
        </h3>
        {summary && (
          <p className="text-sm text-gray-500 line-clamp-2">{summary}</p>
        )}
        {/* 高信任元数据 */}
        <div className="flex items-center gap-2 mt-3 text-[11px] text-gray-400">
          {readingMinutes && <span>预计 {readingMinutes} 分钟</span>}
          {medicalReviewer && (
            <span className="inline-flex items-center gap-0.5 px-1.5 py-0.5 bg-[#F0F9F8] text-clinical-teal rounded">
              <span className="text-[9px]">🩺</span> {medicalReviewer} 审校
            </span>
          )}
        </div>
      </div>
    </Link>
  )
}
