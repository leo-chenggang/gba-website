import { NextRequest, NextResponse } from 'next/server'
import prisma from '@/lib/prisma'

type Ctx = { params: Promise<{ id: string }> }

export async function GET(_: NextRequest, { params }: Ctx) {
  const { id: rawId } = await params
  const id = parseInt(rawId)
  if (isNaN(id)) return NextResponse.json({ error: '无效ID' }, { status: 400 })

  const article = await prisma.newsArticle.findUnique({ where: { id } })
  if (!article) return NextResponse.json({ error: '未找到' }, { status: 404 })
  return NextResponse.json(article)
}

export async function PUT(req: NextRequest, { params }: Ctx) {
  const { id: rawId } = await params
  const id = parseInt(rawId)
  if (isNaN(id)) return NextResponse.json({ error: '无效ID' }, { status: 400 })

  try {
    const body = await req.json()
    const { title, titleEn, slug, summary, summaryEn, content, contentEn, coverImageUrl, category, published, isActive } = body

    const article = await prisma.newsArticle.update({
      where: { id },
      data: {
        title,
        titleEn:      titleEn      ?? null,
        slug,
        summary:      summary      ?? null,
        summaryEn:    summaryEn    ?? null,
        content:      content      ?? '',
        contentEn:    contentEn    ?? null,
        coverImageUrl: coverImageUrl ?? null,
        category:     category     ?? 'news',
        published:    published    ?? false,
        publishedAt:  published ? new Date() : null,
        ...(isActive !== undefined ? { isActive } : {}),
      },
    })
    return NextResponse.json(article)
  } catch (err) {
    return NextResponse.json({ error: String(err) }, { status: 500 })
  }
}

export async function DELETE(_: NextRequest, { params }: Ctx) {
  const { id: rawId } = await params
  const id = parseInt(rawId)
  if (isNaN(id)) return NextResponse.json({ error: '无效ID' }, { status: 400 })

  try {
    // 软删：标记 isActive=false（可恢复，对齐手册④软删 isActive）
    await prisma.newsArticle.update({ where: { id }, data: { isActive: false } })
    return NextResponse.json({ success: true })
  } catch (err) {
    return NextResponse.json({ error: String(err) }, { status: 500 })
  }
}
