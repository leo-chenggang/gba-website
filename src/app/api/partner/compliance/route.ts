import { NextResponse } from 'next/server'
import prisma from '@/lib/prisma'

export async function GET() {
  const sections = await prisma.complianceSection.findMany({
    orderBy: { sortOrder: 'asc' },
    select: {
      key: true, title: true, titleEn: true, conclusion: true,
      riskLevel: true, contentHtml: true, sortOrder: true,
    },
  })
  return NextResponse.json(sections)
}
