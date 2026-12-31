import { NextRequest, NextResponse } from 'next/server'
import prisma from '@/lib/prisma'
import { withRouteHandler } from '@/lib/api-handler'

type Ctx = { params: Promise<{ id: string }> }

// 版本快照列表
export async function GET(_: NextRequest, { params }: Ctx) {
  const { id: rawId } = await params
  const id = parseInt(rawId)
  if (isNaN(id)) return NextResponse.json({ error: '无效ID' }, { status: 400 })

  const revisions = await prisma.newsArticleRevision.findMany({
    where: { articleId: id },
    orderBy: { createdAt: 'desc' },
    take: 30,
  })
  return NextResponse.json(revisions.map((r) => ({
    id: r.id,
    createdAt: r.createdAt,
    reviewComment: r.reviewComment,
    snapshot: safeParse(r.snapshotJson),
  })))
}

// 回滚到指定版本
export const POST = withRouteHandler({
  auth: { mode: 'admin' },
  handler: async ({ req, params }) => {
    const { id: rawId } = params
    const id = parseInt(rawId)
    if (isNaN(id)) return NextResponse.json({ error: '无效ID' }, { status: 400 })

    const { revisionId } = await req.json().catch(() => ({ revisionId: 0 }))
    const rev = await prisma.newsArticleRevision.findUnique({ where: { id: Number(revisionId) } })
    if (!rev || rev.articleId !== id) return NextResponse.json({ error: '版本不存在' }, { status: 404 })

    const snap = safeParse(rev.snapshotJson)
    await prisma.newsArticle.update({
      where: { id },
      data: {
        title: snap.title, subtitle: snap.subtitle, summary: snap.summary,
        contentJson: snap.contentJson, contentJsonTc: snap.contentJsonTc,
        titleTc: snap.titleTc, subtitleTc: snap.subtitleTc, summaryTc: snap.summaryTc,
        coverImageUrl: snap.coverImageUrl, category: snap.category,
        cardLayoutType: snap.cardLayoutType, diseaseTags: snap.diseaseTags,
        authorName: snap.authorName, medicalReviewer: snap.medicalReviewer,
        readingMinutes: snap.readingMinutes, status: snap.status,
      },
    })

    return NextResponse.json({ success: true })
  }
})

function safeParse(s: string): any {
  try { return JSON.parse(s) } catch { return {} }
}
