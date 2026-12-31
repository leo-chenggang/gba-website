import { NextRequest, NextResponse } from 'next/server'
import prisma from '@/lib/prisma'
import { withRouteHandler } from '@/lib/api-handler'

export const dynamic = 'force-dynamic'

// GET 社交媒体链接列表（前台用，只返回启用）
export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url)
  const activeOnly = searchParams.get('all') !== 'true'
  const links = await prisma.socialLink.findMany({
    where: activeOnly ? { isActive: true } : {},
    orderBy: { sortOrder: 'asc' },
  })
  return NextResponse.json(links)
}

// POST 创建社交媒体链接
export const POST = withRouteHandler({
  auth: { mode: 'admin' },
  handler: async ({ req }) => {
    const body = await req.json().catch(() => null)
    if (!body?.name) return NextResponse.json({ error: '名称必填' }, { status: 400 })
    const link = await prisma.socialLink.create({
      data: {
        type: body.type || 'linkedin',
        name: body.name,
        url: body.url || null,
        account: body.account || null,
        sortOrder: body.sortOrder ?? 0,
        isActive: body.isActive ?? true,
      },
    })
    return NextResponse.json(link, { status: 201 })
  }
})
