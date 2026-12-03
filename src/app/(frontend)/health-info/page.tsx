export const revalidate = 600

import prisma from '@/lib/prisma'
import NewsCard from '@/components/frontend/NewsCard'
import NewsCategoryTabs from '@/components/frontend/NewsCategoryTabs'
import PageBanner from '@/components/frontend/PageBanner'

export default async function HealthInfoPage() {
  const latest = await prisma.newsArticle.findMany({
    where: { published: true, isActive: true },
    orderBy: { publishedAt: 'desc' },
    take: 6,
  })

  return (
    <div>
      <PageBanner title="健康资讯" subtitle="Health Information & News" />

      <NewsCategoryTabs current="全部" />

      <section className="py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <h2 className="text-2xl font-bold text-[#0A2647] mb-8">最新文章</h2>
          {latest.length === 0 ? (
            <div className="text-center text-gray-400 py-12">暂无文章</div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {latest.map((a) => (
                <NewsCard
                  key={a.id}
                  title={a.title}
                  summary={a.summary}
                  coverImageUrl={a.coverImageUrl}
                  category={a.category}
                  publishedAt={a.publishedAt?.toISOString() || null}
                  slug={a.slug}
                />
              ))}
            </div>
          )}
        </div>
      </section>
    </div>
  )
}
