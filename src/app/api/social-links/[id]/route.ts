import { NextRequest, NextResponse } from 'next/server'
import prisma from '@/lib/prisma'
import { withRouteHandler } from '@/lib/api-handler'

// PUT 更新社交媒体链接
export const PUT = withRouteHandler({
  auth: { mode: 'admin' },
  handler: async ({ req, params }) => {
    const { id } = params
    const body = await req.json().catch(() => null)
    if (!body) return NextResponse.json({ error: '无效请求' }, { status: 400 })
    const link = await prisma.socialLink.update({
      where: { id: parseInt(id) },
      data: {
        type: body.type,
        name: body.name,
        url: body.url ?? null,
        account: body.account ?? null,
        sortOrder: body.sortOrder ?? 0,
        isActive: body.isActive ?? true,
      },
    })
    return NextResponse.json(link)
  }
})

// DELETE 软删（isActive=false）
export const DELETE = withRouteHandler({
  auth: { mode: 'admin' },
  handler: async ({ params }) => {
    const { id } = params
    await prisma.socialLink.update({
      where: { id: parseInt(id) },
      data: { isActive: false },
    })
    return NextResponse.json({ ok: true })
  }
})
