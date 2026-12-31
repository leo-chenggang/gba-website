export const revalidate = 600

import prisma from '@/lib/prisma'
import NewsFeed, { type FeedArticle } from '@/components/frontend/NewsFeed'
import NewsCategoryTabs from '@/components/frontend/NewsCategoryTabs'

export default async function IndustryPage() {
  const articles = await prisma.newsArticle.findMany({
    where: { published: true, isActive: true, category: '行业动态' },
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
          <h1 className="text-4xl font-bold mb-3">行业动态</h1>
          <p className="text-gray-300">跨境医疗 · 药械监管 · 临床进展</p>
        </div>
      </section>
      <NewsCategoryTabs current="行业动态" />
      <section className="py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <NewsFeed articles={feedArticles} />
        </div>
      </section>
    </div>
  )
}
