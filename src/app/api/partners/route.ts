import { NextRequest, NextResponse } from 'next/server'
import prisma from '@/lib/prisma'
import { normalizeUrl } from '@/lib/url'
import { withRouteHandler } from '@/lib/api-handler'

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url)
  const all = searchParams.get('all') === '1'
  const partners = await prisma.partner.findMany({
    where: all ? undefined : { isActive: true },
    orderBy: { sortOrder: 'asc' },
  })
  return NextResponse.json(partners)
}

export const POST = withRouteHandler({
  auth: { mode: 'admin' },
  handler: async ({ req }) => {
    try {
      const body = await req.json()
      const { name, logoUrl, websiteUrl, category, sortOrder } = body
      if (!name) return NextResponse.json({ error: '名称为必填项' }, { status: 400 })
      const partner = await prisma.partner.create({
        data: { name, logoUrl, websiteUrl: websiteUrl ? normalizeUrl(websiteUrl) : null, category, sortOrder: sortOrder ?? 0 },
      })
      return NextResponse.json(partner, { status: 201 })
    } catch (err) {
      console.error('[POST /api/partners] Error:', err)
      return NextResponse.json({ error: '服务器内部错误，请稍后重试' }, { status: 500 })
    }
  }
})
