// 定时发布：把到期的 SCHEDULED 文章自动转 PUBLISHED
import prisma from '@/lib/prisma'

export async function publishScheduledArticles(): Promise<number> {
  const now = new Date()
  const scheduled = await prisma.newsArticle.findMany({
    where: { status: 'SCHEDULED', publishAt: { lte: now } },
    select: { id: true },
  })
  if (scheduled.length > 0) {
    await prisma.newsArticle.updateMany({
      where: { id: { in: scheduled.map((s) => s.id) } },
      data: { status: 'PUBLISHED', published: true, publishedAt: now, publishAt: null },
    })
  }
  return scheduled.length
}
