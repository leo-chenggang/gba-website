import { NextRequest, NextResponse } from 'next/server'
import prisma from '@/lib/prisma'
import { withRouteHandler } from '@/lib/api-handler'

// 醫美產品（注射類）—— 後台 CRUD

export async function GET() {
  const list = await prisma.aestheticProduct.findMany({ orderBy: { sortOrder: 'asc' } })
  return NextResponse.json(list)
}

export const POST = withRouteHandler({
  auth: { mode: 'admin' },
  handler: async ({ req }) => {
    try {
      const body = await req.json()
      const { name, nickname, category, tagline, description, madeIn, sortOrder } = body || {}
      if (!name) return NextResponse.json({ error: '產品名為必填' }, { status: 400 })
      const row = await prisma.aestheticProduct.create({
        data: { name, nickname: nickname || null, category: category || 'injectable', tagline: tagline || null, description: description || null, madeIn: madeIn || null, sortOrder: sortOrder ?? 0 },
      })
      return NextResponse.json(row, { status: 201 })
    } catch (err) {
      console.error('[POST /api/aesthetics/products] Error:', err)
      return NextResponse.json({ error: '服务器内部错误，请稍后重试' }, { status: 500 })
    }
  }
})

export const PUT = withRouteHandler({
  auth: { mode: 'admin' },
  handler: async ({ req }) => {
    try {
      const body = await req.json()
      const { id, name, nickname, category, tagline, description, madeIn, sortOrder, isActive } = body || {}
      if (!id) return NextResponse.json({ error: '缺少 id' }, { status: 400 })
      const row = await prisma.aestheticProduct.update({
        where: { id: Number(id) },
        data: {
          ...(name !== undefined && { name }),
          ...(nickname !== undefined && { nickname }),
          ...(category !== undefined && { category }),
          ...(tagline !== undefined && { tagline }),
          ...(description !== undefined && { description }),
          ...(madeIn !== undefined && { madeIn }),
          ...(sortOrder !== undefined && { sortOrder: Number(sortOrder) }),
          ...(isActive !== undefined && { isActive }),
        },
      })
      return NextResponse.json(row)
    } catch (err) {
      console.error('[PUT /api/aesthetics/products] Error:', err)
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
      await prisma.aestheticProduct.delete({ where: { id: Number(id) } })
      return NextResponse.json({ ok: true })
    } catch (err) {
      console.error('[DELETE /api/aesthetics/products] Error:', err)
      return NextResponse.json({ error: '服务器内部错误，请稍后重试' }, { status: 500 })
    }
  }
})
