import { NextRequest, NextResponse } from 'next/server'
import prisma from '@/lib/prisma'
import { normalizeUrl } from '@/lib/url'
import { withRouteHandler } from '@/lib/api-handler'

export async function GET(
  _req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id: idStr } = await params
  const id = parseInt(idStr)
  if (isNaN(id)) return NextResponse.json({ error: '无效ID' }, { status: 400 })
  const partner = await prisma.partner.findUnique({ where: { id } })
  if (!partner) return NextResponse.json({ error: '不存在' }, { status: 404 })
  return NextResponse.json(partner)
}

export const PUT = withRouteHandler({
  auth: { mode: 'admin' },
  handler: async ({ req, params }) => {
    const { id: idStr } = params
    const id = parseInt(idStr)
    if (isNaN(id)) return NextResponse.json({ error: '无效ID' }, { status: 400 })
    try {
      const { name, logoUrl, websiteUrl, category, sortOrder, isActive } = await req.json()
      const partner = await prisma.partner.update({
        where: { id },
        data: { name, logoUrl, websiteUrl: websiteUrl ? normalizeUrl(websiteUrl) : null, category, sortOrder: sortOrder ?? 0, ...(isActive !== undefined ? { isActive } : {}) },
      })
      return NextResponse.json(partner)
    } catch (err) {
      console.error('[PUT /api/partners/[id]] Error:', err)
      return NextResponse.json({ error: '服务器内部错误，请稍后重试' }, { status: 500 })
    }
  }
})

export const DELETE = withRouteHandler({
  auth: { mode: 'admin' },
  handler: async ({ params }) => {
    const { id: idStr } = params
    const id = parseInt(idStr)
    if (isNaN(id)) return NextResponse.json({ error: '无效ID' }, { status: 400 })
    try {
      // 软删（对齐手册④软删 isActive）
      await prisma.partner.update({ where: { id }, data: { isActive: false } })
      return NextResponse.json({ ok: true })
    } catch (err) {
      console.error('[DELETE /api/partners/[id]] Error:', err)
      return NextResponse.json({ error: '服务器内部错误，请稍后重试' }, { status: 500 })
    }
  }
})
