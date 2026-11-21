import { NextResponse } from 'next/server'
import prisma from '@/lib/prisma'

export async function GET() {
  const docs = await prisma.complianceDocument.findMany({
    orderBy: { sortOrder: 'asc' },
  })
  return NextResponse.json(docs)
}
