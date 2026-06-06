export const dynamic = 'force-dynamic'

import prisma from '@/lib/prisma'
import NewsCard from '@/components/frontend/NewsCard'
import NewsCategoryTabs from '@/components/frontend/NewsCategoryTabs'

export default async function NewsListPage() {
  const articles = await prisma.newsArticle.findMany({
    where: { published: true },
    orderBy: { publishedAt: 'desc' },
  })
  return (
    <div>
      <section className="bg-gradient-to-br from-[#0A2647] to-[#0d3060] text-white py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <h1 className="text-4xl font-bold mb-3">新闻中心</h1>
          <p className="text-gray-300">公司动态与行业新闻</p>
        </div>
      </section>
      <NewsCategoryTabs current="全部" />
      <section className="py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          {articles.length === 0 ? (
            <div className="text-center text-gray-400 py-12">暂无新闻</div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {articles.map((a) => (
                <NewsCard key={a.id} title={a.title} summary={a.summary}
                  coverImageUrl={a.coverImageUrl} category={a.category}
                  publishedAt={a.publishedAt?.toISOString() || null} slug={a.slug} />
              ))}
            </div>
          )}
        </div>
      </section>
    </div>
  )
}
