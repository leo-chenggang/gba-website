import { NextRequest, NextResponse } from 'next/server'
import prisma from '@/lib/prisma'
import { withRouteHandler } from '@/lib/api-handler'

export async function GET() {
  const packages = await prisma.rightPackage.findMany({ orderBy: { sortOrder: 'asc' } })
  return NextResponse.json(packages)
}

export const POST = withRouteHandler({
  auth: { mode: 'admin' },
  handler: async ({ req }) => {
  try {
    const body = await req.json()
    const { key, type, title, titleEn, fit, services, drugRx, supplement, tagline, totalValue, price, discount, device, notes, ageRange, icon, sortOrder } = body
    if (!key) return NextResponse.json({ error: 'key 为必填项' }, { status: 400 })
    if (!title) return NextResponse.json({ error: '名称为必填项' }, { status: 400 })
    const pkg = await prisma.rightPackage.create({
      data: {
        key, type: type || 'disease', title, titleEn, fit, services,
        drugRx, supplement, tagline, totalValue, price, discount, device, notes,
        ageRange, icon, sortOrder: sortOrder ?? 0,
      },
    })
    return NextResponse.json(pkg, { status: 201 })
  } catch (err) {
    console.error('[POST /api/rights] Error:', err)
    return NextResponse.json({ error: '服务器内部错误，请稍后重试' }, { status: 500 })
  }
  },
})
