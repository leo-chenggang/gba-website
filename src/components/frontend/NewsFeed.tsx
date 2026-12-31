'use client'

import { useMemo, useState } from 'react'
import NewsCard from './NewsCard'

const DISEASE_TAGS = ['全部', '高血压', '高血脂', '冠心病/抗栓', '高尿酸/痛风', '糖尿病', '居家心电监测']

export type FeedArticle = {
  id: number
  title: string
  summary?: string | null
  coverImageUrl?: string | null
  category: string
  slug: string
  publishedAt: string | null
  readingMinutes?: number | null
  medicalReviewer?: string | null
  cardLayoutType?: string | null
  diseaseTags?: string | null
}

export default function NewsFeed({ articles }: { articles: FeedArticle[] }) {
  const [tag, setTag] = useState('全部')
  const [keyword, setKeyword] = useState('')

  const filtered = useMemo(() => {
    return articles.filter((a) => {
      const tags: string[] = a.diseaseTags ? safeParse(a.diseaseTags) : []
      const matchTag = tag === '全部' || tags.includes(tag)
      const kw = keyword.trim()
      const matchKw = !kw || a.title.includes(kw) || (a.summary || '').includes(kw)
      return matchTag && matchKw
    })
  }, [articles, tag, keyword])

  return (
    <div>
      {/* 慢病标签 + 检索 */}
      <div className="flex flex-wrap items-center gap-2 mb-6">
        {DISEASE_TAGS.map((t) => (
          <button
            key={t}
            onClick={() => setTag(t)}
            className={`px-3.5 py-1.5 text-sm rounded-full border transition-colors ${
              tag === t ? 'bg-clinical-navy text-white border-clinical-navy' : 'bg-white text-gray-600 border-gray-200 hover:border-clinical-teal'
            }`}
          >
            {t}
          </button>
        ))}
        <input
          value={keyword}
          onChange={(e) => setKeyword(e.target.value)}
          placeholder="搜索关键词..."
          className="ml-auto px-3 py-1.5 text-sm border border-gray-200 rounded-full focus:outline-none focus:ring-2 focus:ring-clinical-teal w-44"
        />
      </div>

      {/* 卡片流 */}
      {filtered.length === 0 ? (
        <div className="text-center text-gray-400 py-16">暂无匹配文章</div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filtered.map((a) => (
            <NewsCard
              key={a.id}
              title={a.title}
              summary={a.summary}
              coverImageUrl={a.coverImageUrl}
              category={a.category}
              publishedAt={a.publishedAt}
              slug={a.slug}
              readingMinutes={a.readingMinutes}
              medicalReviewer={a.medicalReviewer}
              cardLayoutType={a.cardLayoutType}
            />
          ))}
        </div>
      )}
    </div>
  )
}

function safeParse(s: string): string[] {
  try { return JSON.parse(s) } catch { return [] }
}
