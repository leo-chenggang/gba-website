import { NextRequest, NextResponse } from 'next/server'
import prisma from '@/lib/prisma'
import { getPharmacistSession } from '@/lib/pharmacist-auth'

export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'

// GET /api/pharmacist/tickets → 药剂师工单分诊队列（默认未结单，按 SLA 升序）
export async function GET(req: NextRequest) {
  const session = await getPharmacistSession()
  if (!session) return NextResponse.json({ error: '未登录' }, { status: 401 })

  const { searchParams } = new URL(req.url)
  const status = searchParams.get('status') || ''

  const where = status
    ? { status }
    : { status: { notIn: ['RESOLVED', 'CLOSED', 'REJECTED'] } }

  const tickets = await prisma.consultationTicket.findMany({
    where,
    orderBy: [{ slaDueAt: 'asc' }, { createdAt: 'desc' }],
    take: 100,
  })

  return NextResponse.json({ tickets })
}
