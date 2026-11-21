import { NextRequest, NextResponse } from 'next/server'
import prisma from '@/lib/prisma'

export async function PUT(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params
    const body = await req.json()
    const data: any = {}
    if (body.title !== undefined) data.title = body.title
    if (body.category !== undefined) data.category = body.category
    if (body.fileUrl !== undefined) {
      data.fileUrl = body.fileUrl
      data.isPlaceholder = !body.fileUrl
    }
    const doc = await prisma.complianceDocument.update({
      where: { id: Number(id) },
      data,
    })
    return NextResponse.json(doc)
  } catch (err) {
    console.error('[PUT /api/admin/compliance-documents/:id] Error:', err)
    return NextResponse.json({ error: String(err) }, { status: 500 })
  }
}

export async function DELETE(_req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params
    await prisma.complianceDocument.delete({ where: { id: Number(id) } })
    return NextResponse.json({ success: true })
  } catch (err) {
    console.error('[DELETE /api/admin/compliance-documents/:id] Error:', err)
    return NextResponse.json({ error: String(err) }, { status: 500 })
  }
}
