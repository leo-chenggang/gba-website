import { NextRequest, NextResponse } from 'next/server'
import prisma from '@/lib/prisma'
import { withRouteHandler } from '@/lib/api-handler'

// GET — 取得所有藥品
export async function GET() {
  const products = await prisma.drugProduct.findMany({
    orderBy: { sortOrder: 'asc' },
  })
  return NextResponse.json(products)
}

// POST — 新增藥品
export const POST = withRouteHandler({
  auth: { mode: 'admin' },
  handler: async ({ req }) => {
  try {
    const body = await req.json()
    const { name, nameEn, category, description, imageUrl, sortOrder } = body

    if (!name || !category) {
      return NextResponse.json({ error: '名称和分类为必填项' }, { status: 400 })
    }

    const product = await prisma.drugProduct.create({
      data: {
        name,
        nameEn:      nameEn      ?? null,
        category,
        description: description ?? null,
        imageUrl:    imageUrl    ?? null,
        sortOrder:   sortOrder   ?? 0,
      },
    })
    return NextResponse.json(product, { status: 201 })
  } catch (err) {
    console.error('[POST /api/pharmacy] Error:', err)
    return NextResponse.json({ error: '服务器内部错误，请稍后重试' }, { status: 500 })
  }
  },
})