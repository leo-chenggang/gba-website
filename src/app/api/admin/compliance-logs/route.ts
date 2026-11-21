import { NextResponse } from 'next/server'
import prisma from '@/lib/prisma'

export async function GET() {
  const logs = await prisma.complianceAccessLog.findMany({
    orderBy: { createdAt: 'desc' },
    take: 200,
    include: { partnerAccount: { select: { email: true, companyName: true } } },
  })
  return NextResponse.json(logs)
}
