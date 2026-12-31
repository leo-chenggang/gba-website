import { NextRequest, NextResponse } from 'next/server'
import prisma from '@/lib/prisma'
import { withRouteHandler } from '@/lib/api-handler'

export const PUT = withRouteHandler({
  auth: { mode: 'admin' },
  handler: async ({ req, params }) => {
    try {
      const { id } = params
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
      return NextResponse.json({ error: '服务器内部错误，请稍后重试' }, { status: 500 })
    }
  }
})

export const DELETE = withRouteHandler({
  auth: { mode: 'admin' },
  handler: async ({ params }) => {
    try {
      const { id } = params
      await prisma.complianceDocument.delete({ where: { id: Number(id) } })
      return NextResponse.json({ success: true })
    } catch (err) {
      console.error('[DELETE /api/admin/compliance-documents/:id] Error:', err)
      return NextResponse.json({ error: '服务器内部错误，请稍后重试' }, { status: 500 })
    }
  }
})
