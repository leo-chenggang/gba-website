import { NextRequest, NextResponse } from 'next/server'
import prisma from '@/lib/prisma'

export async function GET() {
  const docs = await prisma.complianceDocument.findMany({
    orderBy: { sortOrder: 'asc' },
  })
  return NextResponse.json(docs)
}

export async function POST(req: NextRequest) {
  try {
    const { title, category, fileUrl, sortOrder } = await req.json()
    if (!title || !category) {
      return NextResponse.json({ error: '标题与分类为必填项' }, { status: 400 })
    }
    const doc = await prisma.complianceDocument.create({
      data: {
        title, category,
        fileUrl: fileUrl || null,
        isPlaceholder: !fileUrl,
        sortOrder: sortOrder ?? 0,
      },
    })
    return NextResponse.json(doc, { status: 201 })
  } catch (err) {
    console.error('[POST /api/admin/compliance-documents] Error:', err)
    return NextResponse.json({ error: String(err) }, { status: 500 })
  }
}
