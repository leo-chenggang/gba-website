import { NextRequest, NextResponse } from 'next/server'
import prisma from '@/lib/prisma'
import { withRouteHandler } from '@/lib/api-handler'

// GET 获取新闻列表
export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url)
  const page  = parseInt(searchParams.get('page')  || '1')
  const limit = parseInt(searchParams.get('limit') || '20')
  const skip  = (page - 1) * limit

  const [items, total] = await Promise.all([
    prisma.newsArticle.findMany({
      orderBy: { createdAt: 'desc' },
      skip,
      take: limit,
    }),
    prisma.newsArticle.count(),
  ])

  return NextResponse.json({ items, total, page, limit })
}

// POST 新增新闻
export const POST = withRouteHandler({
  auth: { mode: 'admin' },
  handler: async ({ req }) => {
    const body = await req.json()
    const { title, slug, subtitle, summary, summaryEn, content, contentEn, contentJson, contentJsonTc, titleTc, subtitleTc, summaryTc, coverImageUrl, category, cardLayoutType, diseaseTags, authorName, medicalReviewer, readingMinutes, status, seoTitle, seoDesc, ogImageUrl, published } = body

    if (!title || !slug) {
      return NextResponse.json({ error: '标题和 slug 为必填项' }, { status: 400 })
    }

    const article = await prisma.newsArticle.create({
      data: {
        title, slug, subtitle, summary, summaryEn, content: content ?? '', contentEn, contentJson, contentJsonTc,
        titleTc, subtitleTc, summaryTc,
        coverImageUrl, category, cardLayoutType: cardLayoutType ?? 'standard',
        diseaseTags, authorName, medicalReviewer, readingMinutes,
        status: status ?? 'PUBLISHED', seoTitle, seoDesc, ogImageUrl,
        published: published ?? false,
      },
    })

    return NextResponse.json(article, { status: 201 })
  }
})
