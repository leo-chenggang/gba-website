import { NextRequest, NextResponse } from 'next/server'
import prisma from '@/lib/prisma'
import { withRouteHandler } from '@/lib/api-handler'

type Ctx = { params: Promise<{ id: string }> }

// PUT — 更新藥品
export const PUT = withRouteHandler({
  auth: { mode: 'admin' },
  handler: async ({ req, params }) => {
  const { id: idStr } = params
  const id = parseInt(idStr)
  if (isNaN(id)) return NextResponse.json({ error: '无效ID' }, { status: 400 })

  try {
    const body = await req.json()
    const { name, nameEn, category, description, imageUrl, isActive, sortOrder } = body

    const product = await prisma.drugProduct.update({
      where: { id },
      data: {
        name,
        nameEn:      nameEn      ?? null,
        category,
        description: description ?? null,
        imageUrl:    imageUrl    ?? null,
        isActive:    isActive    ?? true,
        sortOrder:   sortOrder   ?? 0,
      },
    })
    return NextResponse.json(product)
  } catch (err) {
    console.error('[PUT /api/pharmacy/[id]] Error:', err)
    return NextResponse.json({ error: '服务器内部错误，请稍后重试' }, { status: 500 })
  }
  },
})

// DELETE — 刪除藥品
export const DELETE = withRouteHandler({
  auth: { mode: 'admin' },
  handler: async ({ params }) => {
  const { id: idStr } = params
  const id = parseInt(idStr)
  if (isNaN(id)) return NextResponse.json({ error: '无效ID' }, { status: 400 })

  try {
    await prisma.drugProduct.delete({ where: { id } })
    return NextResponse.json({ success: true })
  } catch (err) {
    console.error('[DELETE /api/pharmacy/[id]] Error:', err)
    return NextResponse.json({ error: '服务器内部错误，请稍后重试' }, { status: 500 })
  }
  },
})