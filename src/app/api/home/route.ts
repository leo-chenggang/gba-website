import { NextRequest, NextResponse } from 'next/server'
import prisma from '@/lib/prisma'
import { withRouteHandler } from '@/lib/api-handler'

// GET — 取得所有 Banner
export async function GET() {
  const banners = await prisma.heroBanner.findMany({
    orderBy: { sortOrder: 'asc' },
  })
  return NextResponse.json(banners)
}

// POST — 新增 Banner（admin 鉴权）
export const POST = withRouteHandler({
  auth: { mode: 'admin' },
  handler: async ({ req }) => {
    try {
      const body = await req.json()
      const { title, subtitle, imageUrl, linkUrl, sortOrder } = body

      if (!title) {
        return NextResponse.json({ error: '标题为必填项' }, { status: 400 })
      }

      const banner = await prisma.heroBanner.create({
        data: {
          title,
          subtitle:   subtitle  ?? null,
          imageUrl:   imageUrl  ?? null,
          linkUrl:    linkUrl   ?? null,
          sortOrder:  sortOrder ?? 0,
        },
      })
      return NextResponse.json(banner, { status: 201 })
    } catch (err) {
      console.error('[POST /api/home] Error:', err)
      return NextResponse.json({ error: '服务器内部错误，请稍后重试' }, { status: 500 })
    }
  },
})