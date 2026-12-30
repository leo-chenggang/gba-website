export const revalidate = 600

import prisma from '@/lib/prisma'
import { publishScheduledArticles } from '@/lib/publishScheduled'
import NewsHero from '@/components/frontend/NewsHero'
import NewsFeed, { type FeedArticle } from '@/components/frontend/NewsFeed'
import NewsCategoryTabs from '@/components/frontend/NewsCategoryTabs'
import PageBanner from '@/components/frontend/PageBanner'

export default async function HealthInfoPage() {
  await publishScheduledArticles()
  const articles = await prisma.newsArticle.findMany({
    where: { published: true, isActive: true },
    orderBy: { publishedAt: 'desc' },
    take: 30,
  })

  const feedArticles: FeedArticle[] = articles.map((a) => ({
    id: a.id,
    title: a.title,
    summary: a.summary,
    coverImageUrl: a.coverImageUrl,
    category: a.category,
    slug: a.slug,
    publishedAt: a.publishedAt?.toISOString() || null,
    readingMinutes: a.readingMinutes,
    medicalReviewer: a.medicalReviewer,
    cardLayoutType: a.cardLayoutType,
    diseaseTags: a.diseaseTags,
  }))

  const feature = feedArticles[0]
  const highlights = feedArticles.slice(1, 4)

  return (
    <div>
      <PageBanner title="健康资讯" subtitle="Health Information & News" />

      <NewsCategoryTabs current="全部" />

      <section className="py-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
          {feature && <NewsHero feature={feature} highlights={highlights} />}

          <div>
            <h2 className="text-2xl font-bold text-[var(--brand-navy)] mb-6">最新文章</h2>
            <NewsFeed articles={feedArticles} />
          </div>
        </div>
      </section>
    </div>
  )
}
