import { NextRequest, NextResponse } from 'next/server'
import prisma from '@/lib/prisma'
import { withRouteHandler } from '@/lib/api-handler'

type Ctx = { params: Promise<{ id: string }> }

// PUT — 更新 Banner（admin 鉴权）
export const PUT = withRouteHandler({
  auth: { mode: 'admin' },
  handler: async ({ req, params }) => {
    const { id: idStr } = params
    const id = parseInt(idStr)
    if (isNaN(id)) return NextResponse.json({ error: '无效ID' }, { status: 400 })

    try {
      const body = await req.json()
      const { title, subtitle, imageUrl, linkUrl, sortOrder, isActive } = body

      const banner = await prisma.heroBanner.update({
        where: { id },
        data: {
          title,
          subtitle:   subtitle  ?? null,
          imageUrl:   imageUrl  ?? null,
          linkUrl:    linkUrl   ?? null,
          sortOrder:  sortOrder ?? 0,
          isActive:   isActive  ?? true,
        },
      })
      return NextResponse.json(banner)
    } catch (err) {
      console.error('[PUT /api/home/[id]] Error:', err)
      return NextResponse.json({ error: '服务器内部错误，请稍后重试' }, { status: 500 })
    }
  },
})

// DELETE — 刪除 Banner（admin 鉴权）
export const DELETE = withRouteHandler({
  auth: { mode: 'admin' },
  handler: async ({ params }) => {
    const { id: idStr } = params
    const id = parseInt(idStr)
    if (isNaN(id)) return NextResponse.json({ error: '无效ID' }, { status: 400 })

    try {
      await prisma.heroBanner.delete({ where: { id } })
      return NextResponse.json({ success: true })
    } catch (err) {
      console.error('[DELETE /api/home/[id]] Error:', err)
      return NextResponse.json({ error: '服务器内部错误，请稍后重试' }, { status: 500 })
    }
  },
})