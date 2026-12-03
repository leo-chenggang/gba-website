export const revalidate = 300

import prisma from '@/lib/prisma'
import Image from 'next/image'
import { notFound } from 'next/navigation'
import { cookies } from 'next/headers'
import NewsCategoryTabs from '@/components/frontend/NewsCategoryTabs'

export default async function NewsDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>
}) {
  const { slug } = await params
  const article = await prisma.newsArticle.findUnique({ where: { slug } })
  if (!article || !article.published || !article.isActive) notFound()

  const lang = (await cookies()).get('lang')?.value || 'cn'
  const isEn = lang === 'en'
  const title = isEn ? (article.titleEn || article.title) : article.title
  const summary = isEn ? (article.summaryEn || article.summary) : article.summary
  const content = isEn ? (article.contentEn || article.content) : article.content

  return (
    <div>
      <section className="bg-gradient-to-br from-[#0A2647] to-[#0d3060] text-white py-16">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <span className="inline-block px-3 py-1 bg-white/15 text-white text-xs rounded-full mb-4">
            {article.category}
          </span>
          <h1 className="text-3xl sm:text-4xl font-bold mb-3">{title}</h1>
          {article.titleEn && <p className="text-gray-300 mb-2">{article.titleEn}</p>}
          {article.publishedAt && (
            <p className="text-sm text-gray-400">
              {new Date(article.publishedAt).toLocaleDateString('zh-CN', {
                year: 'numeric', month: 'long', day: 'numeric',
              })}
            </p>
          )}
        </div>
      </section>

      <NewsCategoryTabs current={article.category || '全部'} />

      <section className="py-16">
        <article className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          {article.coverImageUrl && (
            <Image
              src={article.coverImageUrl}
              alt={article.title}
              width={800}
              height={400}
              className="w-full rounded-xl mb-8 object-cover max-h-96"
            />
          )}
          {summary && (
            <p className="text-lg text-gray-500 leading-relaxed mb-8 p-4 bg-[#F4F7FB] rounded-xl">
              {summary}
            </p>
          )}
          <div
            className="prose max-w-none text-gray-600 leading-relaxed"
            dangerouslySetInnerHTML={{ __html: content }}
          />
        </article>
      </section>
    </div>
  )
}