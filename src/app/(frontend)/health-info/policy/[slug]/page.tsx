export const revalidate = 600

import type { Metadata } from 'next'
import prisma from '@/lib/prisma'
import { notFound } from 'next/navigation'
import { escapeTextToBrHtml } from '@/lib/sanitize'
import NewsCategoryTabs from '@/components/frontend/NewsCategoryTabs'
import { buildAlternates, excerpt } from '@/lib/seo/metadata'

// 06 §一：动态 generateMetadata + canonical/hreflang
export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params
  const article = await prisma.newsArticle.findUnique({
    where: { slug },
    select: { title: true, summary: true, coverImageUrl: true, publishedAt: true, published: true },
  })
  if (!article || !article.published) {
    return { title: '跨境医疗政策解读 | 港壹医' }
  }
  const desc = excerpt(article.summary, 150)
  return {
    title: `${article.title} | 跨境医疗政策解读`,
    description: desc,
    alternates: buildAlternates(`/health-info/policy/${slug}`),
    openGraph: {
      title: `${article.title} | 跨境医疗政策解读`,
      description: desc,
      type: 'article',
      publishedTime: article.publishedAt?.toISOString(),
      images: article.coverImageUrl ? [article.coverImageUrl] : undefined,
    },
  }
}

export default async function NewsDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>
}) {
  const { slug } = await params
  const article = await prisma.newsArticle.findUnique({ where: { slug } })
  if (!article || !article.published) notFound()

  return (
    <div>
      <section className="bg-gradient-to-br from-[var(--brand-navy)] to-brand-navy-soft text-white py-16">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <span className="inline-block px-3 py-1 bg-white/15 text-white text-xs rounded-full mb-4">
            {article.category}
          </span>
          <h1 className="text-3xl sm:text-4xl font-bold mb-3">{article.title}</h1>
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
            <img
              src={article.coverImageUrl}
              alt={article.title}
              className="w-full rounded-xl mb-8 object-contain max-h-96"
            />
          )}
          {article.summary && (
            <p className="text-lg text-gray-500 leading-relaxed mb-8 p-4 bg-[#F4F7FB] rounded-xl">
              {article.summary}
            </p>
          )}
          <div
            className="prose max-w-none text-gray-600 leading-relaxed"
            dangerouslySetInnerHTML={{ __html: escapeTextToBrHtml(article.content) }}
          />
        </article>
      </section>
    </div>
  )
}