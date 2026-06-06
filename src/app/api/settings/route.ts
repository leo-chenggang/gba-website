import { NextRequest, NextResponse } from 'next/server'
import prisma from '@/lib/prisma'

export async function GET() {
  const settings = await prisma.siteSettings.findFirst()
  return NextResponse.json(settings)
}

export async function POST(req: NextRequest) {
  const body = await req.json()
  const existing = await prisma.siteSettings.findFirst()

  const settings = existing
    ? await prisma.siteSettings.update({ where: { id: existing.id }, data: body })
    : await prisma.siteSettings.create({ data: body })

  return NextResponse.json(settings)
}
