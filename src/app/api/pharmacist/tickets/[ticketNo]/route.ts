import { NextRequest, NextResponse } from 'next/server'
import prisma from '@/lib/prisma'
import { getPharmacistSession } from '@/lib/pharmacist-auth'

export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'

// GET /api/pharmacist/tickets/[ticketNo] → 工单详情 + 关联药品/权益包/命中 DDI/患者问卷
export async function GET(req: NextRequest, { params }: { params: Promise<{ ticketNo: string }> }) {
  const session = await getPharmacistSession()
  if (!session) return NextResponse.json({ error: '未登录' }, { status: 401 })

  const { ticketNo } = await params
  const ticket = await prisma.consultationTicket.findUnique({ where: { ticketNo } })
  if (!ticket) return NextResponse.json({ error: '工单不存在' }, { status: 404 })

  const [drugFamily, sku] = await Promise.all([
    ticket.drugFamilyId ? prisma.drugFamily.findUnique({ where: { id: ticket.drugFamilyId } }) : null,
    ticket.skuId ? prisma.rightsSku.findUnique({ where: { id: ticket.skuId } }) : null,
  ])

  let riskTags: unknown[] = []
  if (ticket.riskTagsJson) {
    try {
      riskTags = JSON.parse(ticket.riskTagsJson)
    } catch {
      riskTags = []
    }
  }
  let messages: unknown[] = []
  if (ticket.messagesJson) {
    try {
      messages = JSON.parse(ticket.messagesJson)
    } catch {
      messages = []
    }
  }

  return NextResponse.json({ ticket, drugFamily, sku, riskTags, messages })
}

// PATCH /api/pharmacist/tickets/[ticketNo] → 接单(claim)/签发(resolve)/退回(reject)
export async function PATCH(req: NextRequest, { params }: { params: Promise<{ ticketNo: string }> }) {
  const session = await getPharmacistSession()
  if (!session) return NextResponse.json({ error: '未登录' }, { status: 401 })

  const { ticketNo } = await params
  const ticket = await prisma.consultationTicket.findUnique({ where: { ticketNo } })
  if (!ticket) return NextResponse.json({ error: '工单不存在' }, { status: 404 })

  let body: { action?: string; pharmacistFinalNote?: string; pushedSkuIds?: number[] }
  try {
    body = await req.json()
  } catch {
    return NextResponse.json({ error: '请求格式错误' }, { status: 400 })
  }

  const { action, pharmacistFinalNote, pushedSkuIds } = body

  if (action === 'claim') {
    const updated = await prisma.consultationTicket.update({
      where: { ticketNo },
      data: {
        status: 'IN_PROGRESS',
        assignedPharmacistId: session.id,
        firstSignedAt: ticket.firstSignedAt || new Date(),
      },
    })
    return NextResponse.json(updated)
  }

  if (action === 'resolve') {
    const updated = await prisma.consultationTicket.update({
      where: { ticketNo },
      data: {
        status: 'RESOLVED',
        pharmacistFinalNote: pharmacistFinalNote || '',
        pushedSkuIdsJson: pushedSkuIds ? JSON.stringify(pushedSkuIds) : ticket.pushedSkuIdsJson,
        resolvedAt: new Date(),
      },
    })
    return NextResponse.json(updated)
  }

  if (action === 'reject') {
    const updated = await prisma.consultationTicket.update({
      where: { ticketNo },
      data: {
        status: 'REJECTED',
        pharmacistFinalNote: pharmacistFinalNote || '',
        resolvedAt: new Date(),
      },
    })
    return NextResponse.json(updated)
  }

  return NextResponse.json({ error: '未知操作' }, { status: 400 })
}
