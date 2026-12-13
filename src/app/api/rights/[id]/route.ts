import { NextRequest, NextResponse } from 'next/server'
import prisma from '@/lib/prisma'

export async function PUT(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id: idStr } = await params
  const id = parseInt(idStr)
  if (isNaN(id)) return NextResponse.json({ error: '无效ID' }, { status: 400 })
  try {
    const { key, type, title, titleEn, fit, services, drugRx, supplement, tagline, totalValue, price, discount, device, notes, ageRange, icon, sortOrder, isActive } = await req.json()
    if (!title) return NextResponse.json({ error: '名称为必填项' }, { status: 400 })
    const pkg = await prisma.rightPackage.update({
      where: { id },
      data: {
        key, type, title, titleEn, fit, services, drugRx, supplement,
        tagline, totalValue, price, discount, device, notes,
        ageRange, icon, sortOrder: sortOrder ?? 0, isActive,
      },
    })
    return NextResponse.json(pkg)
  } catch (err) {
    console.error('[PUT /api/rights/[id]] Error:', err)
    return NextResponse.json({ error: String(err) }, { status: 500 })
  }
}

export async function DELETE(
  _req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id: idStr } = await params
  const id = parseInt(idStr)
  if (isNaN(id)) return NextResponse.json({ error: '无效ID' }, { status: 400 })
  try {
    await prisma.rightPackage.delete({ where: { id } })
    return NextResponse.json({ ok: true })
  } catch (err) {
    console.error('[DELETE /api/rights/[id]] Error:', err)
    return NextResponse.json({ error: String(err) }, { status: 500 })
  }
}
