import { NextRequest, NextResponse } from 'next/server'
import prisma from '@/lib/prisma'
import { withRouteHandler } from '@/lib/api-handler'

type Ctx = { params: Promise<{ id: string }> }

export async function GET(_: NextRequest, { params }: Ctx) {
  const { id: rawId } = await params
  const id = parseInt(rawId)
  if (isNaN(id)) return NextResponse.json({ error: '无效ID' }, { status: 400 })

  const article = await prisma.newsArticle.findUnique({ where: { id } })
  if (!article) return NextResponse.json({ error: '未找到' }, { status: 404 })
  return NextResponse.json(article)
}

export const PUT = withRouteHandler({
  auth: { mode: 'admin' },
  handler: async ({ req, params }) => {
    const { id: rawId } = params
    const id = parseInt(rawId)
    if (isNaN(id)) return NextResponse.json({ error: '无效ID' }, { status: 400 })

    try {
      const body = await req.json()
      const { title, titleEn, slug, subtitle, summary, summaryEn, content, contentEn, contentJson, contentJsonTc, titleTc, subtitleTc, summaryTc, coverImageUrl, category, cardLayoutType, diseaseTags, authorName, medicalReviewer, readingMinutes, status, publishAt, seoTitle, seoDesc, ogImageUrl, published, isActive, reviewComment } = body

      // 存版本快照（更新前查旧数据）
      const oldArticle = await prisma.newsArticle.findUnique({ where: { id } })
      if (oldArticle) {
        await prisma.newsArticleRevision.create({
          data: {
            articleId: id,
            reviewComment: reviewComment ?? null,
            snapshotJson: JSON.stringify({
              title: oldArticle.title, subtitle: oldArticle.subtitle, summary: oldArticle.summary,
              contentJson: oldArticle.contentJson, contentJsonTc: oldArticle.contentJsonTc,
              titleTc: oldArticle.titleTc, subtitleTc: oldArticle.subtitleTc, summaryTc: oldArticle.summaryTc,
              coverImageUrl: oldArticle.coverImageUrl, category: oldArticle.category,
              cardLayoutType: oldArticle.cardLayoutType, diseaseTags: oldArticle.diseaseTags,
              authorName: oldArticle.authorName, medicalReviewer: oldArticle.medicalReviewer,
              readingMinutes: oldArticle.readingMinutes, status: oldArticle.status,
            }),
          },
        })
      }

      const article = await prisma.newsArticle.update({
        where: { id },
        data: {
          title,
          titleEn:      titleEn      ?? null,
          slug,
          subtitle:     subtitle     ?? null,
          summary:      summary      ?? null,
          summaryEn:    summaryEn    ?? null,
          content:      content      ?? '',
          contentEn:    contentEn    ?? null,
          contentJson:  contentJson  ?? null,
          contentJsonTc: contentJsonTc ?? null,
          titleTc:      titleTc      ?? null,
          subtitleTc:   subtitleTc   ?? null,
          summaryTc:    summaryTc    ?? null,
          coverImageUrl: coverImageUrl ?? null,
          category:     category     ?? 'news',
          cardLayoutType: cardLayoutType ?? 'standard',
          diseaseTags:  diseaseTags  ?? null,
          authorName:   authorName   ?? null,
          medicalReviewer: medicalReviewer ?? null,
          readingMinutes: readingMinutes ?? null,
          status:       status       ?? 'PUBLISHED',
          publishAt:    publishAt ? new Date(publishAt) : null,
          seoTitle:     seoTitle     ?? null,
          seoDesc:      seoDesc      ?? null,
          ogImageUrl:   ogImageUrl   ?? null,
          published:    published    ?? false,
          publishedAt:  published ? new Date() : null,
          ...(isActive !== undefined ? { isActive } : {}),
        },
      })
      return NextResponse.json(article)
    } catch (err) {
      return NextResponse.json({ error: '服务器内部错误，请稍后重试' }, { status: 500 })
    }
  }
})

export const DELETE = withRouteHandler({
  auth: { mode: 'admin' },
  handler: async ({ params }) => {
    const { id: rawId } = params
    const id = parseInt(rawId)
    if (isNaN(id)) return NextResponse.json({ error: '无效ID' }, { status: 400 })

    try {
      // 软删：标记 isActive=false（可恢复，对齐手册④软删 isActive）
      await prisma.newsArticle.update({ where: { id }, data: { isActive: false } })
      return NextResponse.json({ success: true })
    } catch (err) {
      return NextResponse.json({ error: '服务器内部错误，请稍后重试' }, { status: 500 })
    }
  }
})
