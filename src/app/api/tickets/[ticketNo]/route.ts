import { NextRequest, NextResponse } from 'next/server'
import prisma from '@/lib/prisma'
import { getPharmacistSession } from '@/lib/pharmacist-auth'

export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'

// GET /api/tickets/[ticketNo] → 工单状态查询（药剂师看全部；其他返回脱敏公开状态）
export async function GET(req: NextRequest, { params }: { params: Promise<{ ticketNo: string }> }) {
  const { ticketNo } = await params
  const ticket = await prisma.consultationTicket.findUnique({ where: { ticketNo } })
  if (!ticket) return NextResponse.json({ error: '工单不存在' }, { status: 404 })

  const pharmacist = await getPharmacistSession()
  if (pharmacist) {
    const [drugFamily, sku] = await Promise.all([
      ticket.drugFamilyId ? prisma.drugFamily.findUnique({ where: { id: ticket.drugFamilyId } }) : null,
      ticket.skuId ? prisma.rightsSku.findUnique({ where: { id: ticket.skuId } }) : null,
    ])
    return NextResponse.json({ ticket, drugFamily, sku })
  }

  // 非药剂师：脱敏公开状态（不含对话全文与内部字段）
  return NextResponse.json({
    ticketNo: ticket.ticketNo,
    conversationMode: ticket.conversationMode,
    triageLevel: ticket.triageLevel,
    status: ticket.status,
    pharmacistFinalNote: ticket.pharmacistFinalNote,
    pushedSkuIdsJson: ticket.pushedSkuIdsJson,
    resolvedAt: ticket.resolvedAt,
    slaDueAt: ticket.slaDueAt,
  })
}
