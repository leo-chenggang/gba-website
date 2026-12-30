import { NextRequest, NextResponse } from 'next/server'
import { checkAuth } from '@/lib/auth'
import prisma from '@/lib/prisma'

export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'

// GET /api/admin/clinical-rules?type=ddi|lexicon → 列表
// POST /api/admin/clinical-rules → 新增（body: { type: 'ddi'|'lexicon', ...字段 }）
// PUT /api/admin/clinical-rules → 更新（body: { type, id, ...字段 }）
// DELETE /api/admin/clinical-rules?type=&id= → 删除

export async function GET(req: NextRequest) {
  const ok = await checkAuth()
  if (!ok) return NextResponse.json({ error: '未授权' }, { status: 401 })
  const { searchParams } = new URL(req.url)
  const type = searchParams.get('type') || 'ddi'
  if (type === 'lexicon') {
    const items = await prisma.complianceLexicon.findMany({ orderBy: { ruleIndex: 'asc' } })
    return NextResponse.json({ items })
  }
  const items = await prisma.clinicalRuleDDI.findMany({ orderBy: { ruleCode: 'asc' } })
  return NextResponse.json({ items })
}

export async function POST(req: NextRequest) {
  const ok = await checkAuth()
  if (!ok) return NextResponse.json({ error: '未授权' }, { status: 401 })
  const { type, ...data } = await req.json()
  if (type === 'lexicon') {
    const item = await prisma.complianceLexicon.create({ data })
    return NextResponse.json(item, { status: 201 })
  }
  const item = await prisma.clinicalRuleDDI.create({ data })
  return NextResponse.json(item, { status: 201 })
}

export async function PUT(req: NextRequest) {
  const ok = await checkAuth()
  if (!ok) return NextResponse.json({ error: '未授权' }, { status: 401 })
  const { type, id, ...data } = await req.json()
  if (!id) return NextResponse.json({ error: '缺 id' }, { status: 400 })
  if (type === 'lexicon') {
    const item = await prisma.complianceLexicon.update({ where: { id }, data })
    return NextResponse.json(item)
  }
  const item = await prisma.clinicalRuleDDI.update({ where: { id }, data })
  return NextResponse.json(item)
}

export async function DELETE(req: NextRequest) {
  const ok = await checkAuth()
  if (!ok) return NextResponse.json({ error: '未授权' }, { status: 401 })
  const { searchParams } = new URL(req.url)
  const type = searchParams.get('type') || 'ddi'
  const id = searchParams.get('id')
  if (!id) return NextResponse.json({ error: '缺 id' }, { status: 400 })
  if (type === 'lexicon') {
    await prisma.complianceLexicon.delete({ where: { id } })
  } else {
    await prisma.clinicalRuleDDI.delete({ where: { id } })
  }
  return NextResponse.json({ ok: true })
}
