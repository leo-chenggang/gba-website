import { NextRequest, NextResponse } from 'next/server'
import prisma from '@/lib/prisma'
import { withRouteHandler } from '@/lib/api-handler'

const CATEGORIES = ['降压药', '心血管药', '降糖药', '降尿酸/抗炎', '骨松药', '女性健康', '男性健康', '呼吸系统', '消化系统', '其他']

// GET — 取得所有藥品對照（支持 ?category= 篩選）
export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url)
  const category = searchParams.get('category')
  const where: Record<string, unknown> = {}
  if (category) where.category = category

  const items = await prisma.drugComparison.findMany({
    where,
    orderBy: [{ category: 'asc' }, { sortOrder: 'asc' }],
  })
  return NextResponse.json({ items, categories: CATEGORIES })
}

// POST — 新增對照條目
export const POST = withRouteHandler({
  auth: { mode: 'admin' },
  handler: async ({ req }) => {
    try {
      const body = await req.json()
      const { genericName, genericNameEn, cnBrandName, cnPrice, hkBrandName, hkPrice, hkRegNo, activeIngredient, dosage, indication, category, sortOrder } = body

      if (!genericName || !cnBrandName || !hkBrandName || !category) {
        return NextResponse.json({ error: '化学通用名、内地商品名、香港商品名、分类为必填项' }, { status: 400 })
      }

      const item = await prisma.drugComparison.create({
        data: {
          genericName,
          genericNameEn: genericNameEn ?? null,
          cnBrandName,
          cnPrice:       cnPrice       ?? null,
          hkBrandName,
          hkPrice:       hkPrice       ?? null,
          hkRegNo:       hkRegNo       ?? null,
          activeIngredient: activeIngredient ?? null,
          dosage:        dosage        ?? null,
          indication:    indication    ?? null,
          category,
          sortOrder:     sortOrder     ?? 0,
        },
      })
      return NextResponse.json(item, { status: 201 })
    } catch (err) {
      console.error('[POST /api/drug-comparison]', err)
      return NextResponse.json({ error: '服务器内部错误，请稍后重试' }, { status: 500 })
    }
  }
})
