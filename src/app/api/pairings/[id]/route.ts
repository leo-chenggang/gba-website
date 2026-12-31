import { NextRequest, NextResponse } from 'next/server'
import prisma from '@/lib/prisma'
import { withRouteHandler } from '@/lib/api-handler'

type Ctx = { params: Promise<{ id: string }> }

export async function GET(_: NextRequest, { params }: Ctx) {
  const { id: rawId } = await params
  const id = parseInt(rawId)
  if (isNaN(id)) return NextResponse.json({ error: '无效ID' }, { status: 400 })
  const item = await prisma.drugSupplementPairing.findUnique({ where: { id } })
  if (!item) return NextResponse.json({ error: '未找到' }, { status: 404 })
  return NextResponse.json(item)
}

export const PUT = withRouteHandler({
  auth: { mode: 'admin' },
  handler: async ({ req, params }) => {
    const { id: rawId } = params
    const id = parseInt(rawId)
    if (isNaN(id)) return NextResponse.json({ error: '无效ID' }, { status: 400 })

    const body = await req.json()
    const {
      topic, subTopic, drugBrand, drugName, regNo, activeIngredient, genericName,
      dosage, packaging, level, risks, supplementSpeed, supplementIsdg,
      retailPrice, costPrice, sortOrder, isActive,
    } = body

    const item = await prisma.drugSupplementPairing.update({
      where: { id },
      data: {
        topic, subTopic, drugBrand, drugName, regNo, activeIngredient, genericName,
        dosage, packaging, level, risks, supplementSpeed, supplementIsdg,
        retailPrice, costPrice, sortOrder, isActive,
      },
    })
    return NextResponse.json(item)
  },
})

// 软删（对齐手册④软删 isActive）（admin 鉴权）
export const DELETE = withRouteHandler({
  auth: { mode: 'admin' },
  handler: async ({ params }) => {
    const { id: rawId } = params
    const id = parseInt(rawId)
    if (isNaN(id)) return NextResponse.json({ error: '无效ID' }, { status: 400 })
    await prisma.drugSupplementPairing.update({ where: { id }, data: { isActive: false } })
    return NextResponse.json({ success: true })
  },
})
