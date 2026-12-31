import { NextRequest, NextResponse } from 'next/server'
import prisma from '@/lib/prisma'
import { withRouteHandler } from '@/lib/api-handler'

export const dynamic = 'force-dynamic'

// GET 获取配对目录列表
export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url)
  const topic = searchParams.get('topic')

  const items = await prisma.drugSupplementPairing.findMany({
    where: topic ? { topic } : undefined,
    orderBy: [{ topic: 'asc' }, { sortOrder: 'asc' }],
  })
  return NextResponse.json({ items, total: items.length })
}

// POST 新增配对（admin 鉴权）
export const POST = withRouteHandler({
  auth: { mode: 'admin' },
  handler: async ({ req }) => {
    const body = await req.json()
    const {
      topic, subTopic, drugBrand, drugName, regNo, activeIngredient, genericName,
      dosage, packaging, level, risks, supplementSpeed, supplementIsdg,
      retailPrice, costPrice, sortOrder,
    } = body

    if (!topic || !drugBrand || !drugName) {
      return NextResponse.json({ error: '主题、处方药品牌名、香港注册产品名为必填项' }, { status: 400 })
    }

    const item = await prisma.drugSupplementPairing.create({
      data: {
        topic,
        subTopic:        subTopic        ?? null,
        drugBrand,
        drugName,
        regNo:           regNo           ?? null,
        activeIngredient: activeIngredient ?? null,
        genericName:     genericName     ?? null,
        dosage:          dosage          ?? null,
        packaging:       packaging       ?? null,
        level:           level           ?? 'POM',
        risks:           risks           ?? null,
        supplementSpeed: supplementSpeed ?? null,
        supplementIsdg:  supplementIsdg  ?? null,
        retailPrice:     retailPrice     ?? null,
        costPrice:       costPrice       ?? null,
        sortOrder:       sortOrder       ?? 0,
      },
    })
    return NextResponse.json(item, { status: 201 })
  },
})
