export const dynamic = 'force-dynamic'

import prisma from '@/lib/prisma'
import NewsCard from '@/components/frontend/NewsCard'
import NewsCategoryTabs from '@/components/frontend/NewsCategoryTabs'

export default async function HealthInfoPage() {
  const latest = await prisma.newsArticle.findMany({
    where: { published: true },
    orderBy: { publishedAt: 'desc' },
    take: 6,
  })

  return (
    <div>
      <section className="bg-gradient-to-br from-[#0A2647] to-[#0d3060] text-white py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <h1 className="text-4xl font-bold mb-3">健康资讯</h1>
          <p className="text-gray-300">最新医疗动态与健康知识</p>
        </div>
      </section>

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
