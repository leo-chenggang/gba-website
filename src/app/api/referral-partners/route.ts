import { NextRequest, NextResponse } from 'next/server'
import prisma from '@/lib/prisma'

// 推薦機構名單（B2B2C 轉介溯源）—— 後台 CRUD
// 前台表單的「推薦機構」下拉選項由此讀取（GET 僅返回 isActive 的，供表單下拉）

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url)
  const all = searchParams.get('all') === '1' // all=1 供後台查全部（含停用）
  const list = await prisma.referralPartner.findMany({
    where: all ? undefined : { isActive: true },
    orderBy: { sortOrder: 'asc' },
  })
  return NextResponse.json(list)
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json()
    const { name, sortOrder } = body || {}
    if (!name || !String(name).trim()) return NextResponse.json({ error: '機構名為必填' }, { status: 400 })
    const row = await prisma.referralPartner.create({ data: { name: String(name).trim(), sortOrder: sortOrder ?? 0 } })
    return NextResponse.json(row, { status: 201 })
  } catch (err) {
    console.error('[POST /api/referral-partners] Error:', err)
    return NextResponse.json({ error: String(err) }, { status: 500 })
  }
}

export async function PUT(req: NextRequest) {
  try {
    const body = await req.json()
    const { id, name, sortOrder, isActive } = body || {}
    if (!id) return NextResponse.json({ error: '缺少 id' }, { status: 400 })
    const row = await prisma.referralPartner.update({
      where: { id: Number(id) },
      data: {
        ...(name !== undefined && { name }),
        ...(sortOrder !== undefined && { sortOrder: Number(sortOrder) }),
        ...(isActive !== undefined && { isActive }),
      },
    })
    return NextResponse.json(row)
  } catch (err) {
    console.error('[PUT /api/referral-partners] Error:', err)
    return NextResponse.json({ error: String(err) }, { status: 500 })
  }
}

export async function DELETE(req: NextRequest) {
  try {
    const id = new URL(req.url).searchParams.get('id')
    if (!id) return NextResponse.json({ error: '缺少 id' }, { status: 400 })
    await prisma.referralPartner.delete({ where: { id: Number(id) } })
    return NextResponse.json({ ok: true })
  } catch (err) {
    console.error('[DELETE /api/referral-partners] Error:', err)
    return NextResponse.json({ error: String(err) }, { status: 500 })
  }
}
