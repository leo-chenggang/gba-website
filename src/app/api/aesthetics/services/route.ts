import { NextRequest, NextResponse } from 'next/server'
import prisma from '@/lib/prisma'
import { withRouteHandler } from '@/lib/api-handler'

// 醫美核心服務 —— 後台 CRUD（前台頁面直接讀 prisma，不經此 API）

export async function GET() {
  const list = await prisma.aestheticService.findMany({ orderBy: { sortOrder: 'asc' } })
  return NextResponse.json(list)
}

export const POST = withRouteHandler({
  auth: { mode: 'admin' },
  handler: async ({ req }) => {
    try {
      const body = await req.json()
      const { key, title, titleEn, description, icon, sortOrder } = body || {}
      if (!key || !title) return NextResponse.json({ error: 'key 與 title 為必填' }, { status: 400 })
      const row = await prisma.aestheticService.create({
        data: { key, title, titleEn: titleEn || null, description: description || null, icon: icon || null, sortOrder: sortOrder ?? 0 },
      })
      return NextResponse.json(row, { status: 201 })
    } catch (err) {
      console.error('[POST /api/aesthetics/services] Error:', err)
      return NextResponse.json({ error: '服务器内部错误，请稍后重试' }, { status: 500 })
    }
  }
})

export const PUT = withRouteHandler({
  auth: { mode: 'admin' },
  handler: async ({ req }) => {
    try {
      const body = await req.json()
      const { id, key, title, titleEn, description, icon, sortOrder, isActive } = body || {}
      if (!id) return NextResponse.json({ error: '缺少 id' }, { status: 400 })
      const row = await prisma.aestheticService.update({
        where: { id: Number(id) },
        data: {
          ...(key !== undefined && { key }),
          ...(title !== undefined && { title }),
          ...(titleEn !== undefined && { titleEn }),
          ...(description !== undefined && { description }),
          ...(icon !== undefined && { icon }),
          ...(sortOrder !== undefined && { sortOrder: Number(sortOrder) }),
          ...(isActive !== undefined && { isActive }),
        },
      })
      return NextResponse.json(row)
    } catch (err) {
      console.error('[PUT /api/aesthetics/services] Error:', err)
      return NextResponse.json({ error: '服务器内部错误，请稍后重试' }, { status: 500 })
    }
  }
})

export const DELETE = withRouteHandler({
  auth: { mode: 'admin' },
  handler: async ({ req }) => {
    try {
      const id = new URL(req.url).searchParams.get('id')
      if (!id) return NextResponse.json({ error: '缺少 id' }, { status: 400 })
      await prisma.aestheticService.delete({ where: { id: Number(id) } })
      return NextResponse.json({ ok: true })
    } catch (err) {
      console.error('[DELETE /api/aesthetics/services] Error:', err)
      return NextResponse.json({ error: '服务器内部错误，请稍后重试' }, { status: 500 })
    }
  }
})
