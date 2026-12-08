import { NextRequest, NextResponse } from 'next/server'
import prisma from '@/lib/prisma'

export async function POST(req: NextRequest) {
  try {
    const body = await req.json()
    const { name, fromEmail, message, referralOrg, referralName } = body

    if (!name || !fromEmail || !message) {
      return NextResponse.json({ error: '请填写完整信息' }, { status: 400 })
    }

    // 合作伙伴推荐（机构代码）必填 + 有效性校验（匹配后台 isActive 机构）
    const referralOrgS = String(referralOrg || '').trim()
    const referralNameS = String(referralName || '').trim()
    if (!referralOrgS) return NextResponse.json({ error: '请填写机构代码' }, { status: 400 })
    if (referralOrgS.length > 30) return NextResponse.json({ error: '机构代码过长' }, { status: 400 })
    const partner = await prisma.referralPartner.findUnique({ where: { code: referralOrgS } })
    if (!partner || !partner.isActive) return NextResponse.json({ error: '机构代码无效，请核对后重新填写' }, { status: 400 })

    await prisma.contactMessage.create({
      data: { name, email: fromEmail, message, referralOrg: referralOrgS || null, referralName: referralNameS || null },
    })

    return NextResponse.json({ success: true })
  } catch (err) {
    console.error('[POST /api/contact] Error:', err)
    return NextResponse.json({ error: '发送失败' }, { status: 500 })
  }
}

// 後台讀取
export async function GET() {
  const messages = await prisma.contactMessage.findMany({
    orderBy: { createdAt: 'desc' },
  })
  return NextResponse.json(messages)
}

// 標記已讀
export async function PATCH(req: NextRequest) {
  try {
    const body = await req.json()
    const { id, read } = body
    if (!id) return NextResponse.json({ error: '缺少 ID' }, { status: 400 })
    await prisma.contactMessage.update({
      where: { id: Number(id) },
      data: { read: read === undefined ? true : !!read },
    })
    return NextResponse.json({ success: true })
  } catch (err) {
    console.error('[PATCH /api/contact] Error:', err)
    return NextResponse.json({ error: '更新失败' }, { status: 500 })
  }
}
