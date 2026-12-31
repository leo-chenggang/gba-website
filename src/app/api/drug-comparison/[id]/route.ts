import { NextRequest, NextResponse } from 'next/server'
import prisma from '@/lib/prisma'
import { withRouteHandler } from '@/lib/api-handler'

// PUT — 更新對照條目
export const PUT = withRouteHandler({
  auth: { mode: 'admin' },
  handler: async ({ req, params }) => {
    try {
      const { id } = params
      const body = await req.json()
      const { genericName, genericNameEn, cnBrandName, cnPrice, hkBrandName, hkPrice, hkRegNo, activeIngredient, dosage, indication, category, sortOrder, isActive } = body

      const item = await prisma.drugComparison.update({
        where: { id: parseInt(id) },
        data: {
          genericName,
          genericNameEn,
          cnBrandName,
          cnPrice,
          hkBrandName,
          hkPrice,
          hkRegNo,
          activeIngredient,
          dosage,
          indication,
          category,
          sortOrder,
          isActive,
        },
      })
      return NextResponse.json(item)
    } catch (err) {
      console.error('[PUT /api/drug-comparison]', err)
      return NextResponse.json({ error: '服务器内部错误，请稍后重试' }, { status: 500 })
    }
  }
})

// DELETE — 刪除對照條目
export const DELETE = withRouteHandler({
  auth: { mode: 'admin' },
  handler: async ({ params }) => {
    try {
      const { id } = params
      await prisma.drugComparison.delete({ where: { id: parseInt(id) } })
      return NextResponse.json({ success: true })
    } catch (err) {
      console.error('[DELETE /api/drug-comparison]', err)
      return NextResponse.json({ error: '服务器内部错误，请稍后重试' }, { status: 500 })
    }
  }
})
