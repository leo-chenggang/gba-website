import { NextResponse } from 'next/server'
import prisma from '@/lib/prisma'

export async function GET() {
  const files = await prisma.mediaFile.findMany({
    orderBy: { createdAt: 'desc' },
  })
  return NextResponse.json(files)
}
