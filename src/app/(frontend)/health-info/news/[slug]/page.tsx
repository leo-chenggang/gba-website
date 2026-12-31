export const revalidate = 300

import type { Metadata } from 'next'
import prisma from '@/lib/prisma'
import { notFound } from 'next/navigation'
import { cookies } from 'next/headers'
import { publishScheduledArticles } from '@/lib/publishScheduled'
import RichArticleReader from '@/components/frontend/RichArticleReader'
import { parseBlocks, estimateReadingMinutes, type ContentBlock } from '@/lib/contentBlocks'
import type { PackageRef } from '@/components/frontend/RichBlockRenderer'
import { buildAlternates, excerpt } from '@/lib/seo/metadata'

// 06 §一：动态 generateMetadata + canonical/hreflang
export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params
  const article = await prisma.newsArticle.findUnique({
    where: { slug },
    select: { title: true, summary: true, coverImageUrl: true, publishedAt: true, published: true, isActive: true },
  })
  if (!article || !article.published || !article.isActive) {
    return { title: '健康资讯 | 港壹医' }
  }
  const desc = excerpt(article.summary, 150)
  return {
    title: `${article.title} | 港壹医健康资讯`,
    description: desc,
    alternates: buildAlternates(`/health-info/news/${slug}`),
    openGraph: {
      title: `${article.title} | 港壹医健康资讯`,
      description: desc,
      type: 'article',
      publishedTime: article.publishedAt?.toISOString(),
      images: article.coverImageUrl ? [article.coverImageUrl] : undefined,
    },
  }
}

export default async function NewsDetailPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params
  await publishScheduledArticles()
  const article = await prisma.newsArticle.findUnique({ where: { slug } })
  if (!article || !article.published || !article.isActive) notFound()

  // 简繁双轨：读 cookie lang 判断（cn=简体 / tc=繁体），繁体读 Tc 字段（无则回退简体）
  const lang = (await cookies()).get('lang')?.value || 'cn'
  const isTc = lang === 'tc'
  const title = isTc ? (article.titleTc || article.title) : article.title
  const subtitle = isTc ? (article.subtitleTc || article.subtitle) : article.subtitle
  const summary = isTc ? (article.summaryTc || article.summary) : article.summary

  // 解析块级内容（兼容存量纯文本：无 contentJson 时把 content HTML 降级为 paragraph 块）
  const parsed = parseBlocks(isTc ? (article.contentJsonTc || article.contentJson) : article.contentJson)
  const blocks: ContentBlock[] = parsed.length > 0
    ? parsed
    : (article.content ? [{ type: 'paragraph', html: article.content } as ContentBlock] : [])

  // 内嵌权益包卡片：查 package 块对应的 SKU
  const pkgIds = blocks.filter((b) => b.type === 'package').map((b) => (b as { targetId: number }).targetId)
  let packages: Record<number, PackageRef> = {}
  if (pkgIds.length > 0) {
    const skus = await prisma.rightsSku.findMany({
      where: { id: { in: pkgIds } },
      include: { drugFamily: true },
    })
    packages = Object.fromEntries(
      skus.map((s) => [s.id, {
        name: `${s.drugFamily.hkBrandName}${s.dosage ? ' ' + s.dosage : ''} · ${s.tier}`,
        price: s.price,
        imageUrl: s.drugFamily.imageUrl,
        slug: s.drugFamily.slug,
        hkRegNo: s.drugFamily.regNos?.split(',')[0] || null,
      }] as [number, PackageRef])
    )
  }

  // 文末关联权益包（最近 3 款有图权益包家族）
  const relatedFamilies = await prisma.drugFamily.findMany({
    where: { isActive: true, skus: { some: { isActive: true } } },
    orderBy: { sortOrder: 'asc' },
    take: 3,
    include: { skus: { where: { isActive: true }, orderBy: { price: 'asc' }, take: 1 } },
  })
  const relatedPackages: PackageRef[] = relatedFamilies
    .filter((f) => f.skus.length > 0)
    .map((f) => ({
      name: f.hkBrandName,
      price: f.skus[0].price,
      imageUrl: f.imageUrl,
      slug: f.slug,
      hkRegNo: f.regNos?.split(',')[0] || null,
    }))

  const readingMinutes = article.readingMinutes || estimateReadingMinutes(blocks)

  return (
    <div className="py-10">
      <RichArticleReader
        title={title}
        subtitle={subtitle}
        category={article.category}
        authorName={article.authorName}
        medicalReviewer={article.medicalReviewer}
        readingMinutes={readingMinutes}
        publishedAt={article.publishedAt?.toISOString() || null}
        coverImageUrl={article.coverImageUrl}
        blocks={blocks}
        packages={packages}
        relatedPackages={relatedPackages}
      />
    </div>
  )
}
