import { NextRequest, NextResponse } from 'next/server'
import prisma from '@/lib/prisma'

// 推薦機構名單（B2B2C 轉介溯源）—— 後台 CRUD（機構名 + 機構代碼）
// 前台表單不再讀取下拉，改為用戶手動填寫機構代碼；此 GET 供後台管理（all=1 查全部）使用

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
    const { name, sortOrder, code } = body || {}
    if (!name || !String(name).trim()) return NextResponse.json({ error: '機構名為必填' }, { status: 400 })
    const codeS = code ? String(code).trim() : null
    // 機構代碼唯一性（選填，填了須唯一）
    if (codeS) {
      const dup = await prisma.referralPartner.findUnique({ where: { code: codeS } })
      if (dup) return NextResponse.json({ error: '機構代碼已存在' }, { status: 400 })
    }
    const row = await prisma.referralPartner.create({ data: { name: String(name).trim(), code: codeS, sortOrder: sortOrder ?? 0 } })
    return NextResponse.json(row, { status: 201 })
  } catch (err) {
    console.error('[POST /api/referral-partners] Error:', err)
    return NextResponse.json({ error: String(err) }, { status: 500 })
  }
}

export async function PUT(req: NextRequest) {
  try {
    const body = await req.json()
    const { id, name, sortOrder, isActive, code } = body || {}
    if (!id) return NextResponse.json({ error: '缺少 id' }, { status: 400 })
    // 機構代碼唯一性（改 code 時校驗，排除自身）
    const codeS = code === undefined ? undefined : (code ? String(code).trim() : null)
    if (codeS) {
      const dup = await prisma.referralPartner.findUnique({ where: { code: codeS } })
      if (dup && dup.id !== Number(id)) return NextResponse.json({ error: '機構代碼已存在' }, { status: 400 })
    }
    const row = await prisma.referralPartner.update({
      where: { id: Number(id) },
      data: {
        ...(name !== undefined && { name }),
        ...(codeS !== undefined && { code: codeS }),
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
