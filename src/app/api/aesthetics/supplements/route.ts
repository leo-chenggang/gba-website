import { NextRequest, NextResponse } from 'next/server'
import prisma from '@/lib/prisma'
import { withRouteHandler } from '@/lib/api-handler'

// 保健品 —— 後台 CRUD

export async function GET() {
  const list = await prisma.wellnessSupplement.findMany({ orderBy: { sortOrder: 'asc' } })
  return NextResponse.json(list)
}

export const POST = withRouteHandler({
  auth: { mode: 'admin' },
  handler: async ({ req }) => {
    try {
      const body = await req.json()
      const { name, nameEn, madeIn, description, sortOrder } = body || {}
      if (!name) return NextResponse.json({ error: '產品名為必填' }, { status: 400 })
      const row = await prisma.wellnessSupplement.create({
        data: { name, nameEn: nameEn || null, madeIn: madeIn || null, description: description || null, sortOrder: sortOrder ?? 0 },
      })
      return NextResponse.json(row, { status: 201 })
    } catch (err) {
      console.error('[POST /api/aesthetics/supplements] Error:', err)
      return NextResponse.json({ error: '服务器内部错误，请稍后重试' }, { status: 500 })
    }
  }
})

export const PUT = withRouteHandler({
  auth: { mode: 'admin' },
  handler: async ({ req }) => {
    try {
      const body = await req.json()
      const { id, name, nameEn, madeIn, description, sortOrder, isActive } = body || {}
      if (!id) return NextResponse.json({ error: '缺少 id' }, { status: 400 })
      const row = await prisma.wellnessSupplement.update({
        where: { id: Number(id) },
        data: {
          ...(name !== undefined && { name }),
          ...(nameEn !== undefined && { nameEn }),
          ...(madeIn !== undefined && { madeIn }),
          ...(description !== undefined && { description }),
          ...(sortOrder !== undefined && { sortOrder: Number(sortOrder) }),
          ...(isActive !== undefined && { isActive }),
        },
      })
      return NextResponse.json(row)
    } catch (err) {
      console.error('[PUT /api/aesthetics/supplements] Error:', err)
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
      await prisma.wellnessSupplement.delete({ where: { id: Number(id) } })
      return NextResponse.json({ ok: true })
    } catch (err) {
      console.error('[DELETE /api/aesthetics/supplements] Error:', err)
      return NextResponse.json({ error: '服务器内部错误，请稍后重试' }, { status: 500 })
    }
  }
})
