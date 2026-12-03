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
}

export default function NewsCard({ title, summary, coverImageUrl, category, publishedAt, slug }: Props) {
  const [imgError, setImgError] = useState(false)

  return (
    <Link
      href={`/health-info/news/${slug}`}
      className="group bg-white rounded-xl border border-gray-100 overflow-hidden hover:shadow-lg hover:border-[#C9A84C]/30 transition-all"
    >
      <div className="relative bg-gray-50 overflow-hidden h-48">
        {coverImageUrl && !imgError ? (
          <Image src={coverImageUrl} alt={title} fill sizes="(max-width: 768px) 100vw, 33vw"
            onError={() => setImgError(true)}
            className="object-cover group-hover:scale-105 transition-transform duration-300" />
        ) : (
          <div className="w-full h-full flex items-center justify-center">
            <Newspaper className="w-8 h-8 text-gray-300" />
          </div>
        )}
      </div>
      <div className="p-5">
        <div className="flex items-center gap-2 mb-2">
          <span className="px-2 py-0.5 bg-[#F4F7FB] text-[#1E6FBF] text-xs rounded-full">{category}</span>
          {publishedAt && (
            <span className="text-xs text-gray-400">
              {new Date(publishedAt).toLocaleDateString('zh-CN')}
            </span>
          )}
        </div>
        <h3 className="font-semibold text-gray-800 mb-2 group-hover:text-[#0A2647] transition-colors line-clamp-2">
          {title}
        </h3>
        {summary && (
          <p className="text-sm text-gray-500 line-clamp-2">{summary}</p>
        )}
      </div>
    </Link>
  )
}
