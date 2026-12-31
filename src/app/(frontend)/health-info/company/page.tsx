export const revalidate = 600

import prisma from '@/lib/prisma'
import NewsFeed, { type FeedArticle } from '@/components/frontend/NewsFeed'
import NewsCategoryTabs from '@/components/frontend/NewsCategoryTabs'

export default async function CompanyNewsPage() {
  const articles = await prisma.newsArticle.findMany({
    where: { published: true, isActive: true, category: '公司新闻' },
    orderBy: { publishedAt: 'desc' },
  })

  const feedArticles: FeedArticle[] = articles.map((a) => ({
    id: a.id, title: a.title, summary: a.summary, coverImageUrl: a.coverImageUrl,
    category: a.category, slug: a.slug, publishedAt: a.publishedAt?.toISOString() || null,
    readingMinutes: a.readingMinutes, medicalReviewer: a.medicalReviewer,
    cardLayoutType: a.cardLayoutType, diseaseTags: a.diseaseTags,
  }))

  return (
    <div>
      <section className="bg-gradient-to-br from-[var(--brand-navy)] to-brand-navy-soft text-white py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <h1 className="text-4xl font-bold mb-3">公司新闻</h1>
          <p className="text-gray-300">品牌动态 · 企业资讯</p>
        </div>
      </section>
      <NewsCategoryTabs current="公司新闻" />
      <section className="py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <NewsFeed articles={feedArticles} />
        </div>
      </section>
    </div>
  )
}
