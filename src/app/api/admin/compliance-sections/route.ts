import { NextRequest, NextResponse } from 'next/server'
import prisma from '@/lib/prisma'
import { withRouteHandler } from '@/lib/api-handler'

export async function GET() {
  const sections = await prisma.complianceSection.findMany({
    orderBy: { sortOrder: 'asc' },
  })
  return NextResponse.json(sections)
}

export const PUT = withRouteHandler({
  auth: { mode: 'admin' },
  handler: async ({ req }) => {
    try {
      const { key, conclusion, riskLevel, title, titleEn } = await req.json()
      if (!key) return NextResponse.json({ error: '缺少 key' }, { status: 400 })
      const data: any = {}
      if (conclusion !== undefined) data.conclusion = conclusion
      if (riskLevel !== undefined) data.riskLevel = riskLevel
      if (title !== undefined) data.title = title
      if (titleEn !== undefined) data.titleEn = titleEn
      const section = await prisma.complianceSection.update({
        where: { key },
        data,
      })
      return NextResponse.json(section)
    } catch (err) {
      console.error('[PUT /api/admin/compliance-sections] Error:', err)
      return NextResponse.json({ error: '服务器内部错误，请稍后重试' }, { status: 500 })
    }
  }
})
