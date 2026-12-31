import { NextRequest, NextResponse } from 'next/server'
import prisma from '@/lib/prisma'
import { withRouteHandler } from '@/lib/api-handler'

// GET — 取得所有服務區塊
export async function GET() {
  const sections = await prisma.serviceSection.findMany({
    orderBy: { id: 'asc' },
  })
  return NextResponse.json(sections)
}

// PUT — 依 key 批量更新
export const PUT = withRouteHandler({
  auth: { mode: 'admin' },
  handler: async ({ req }) => {
    try {
      const body = await req.json()
      const { key, title, titleEn, description, imageUrl } = body

      if (!key) return NextResponse.json({ error: 'key 为必填项' }, { status: 400 })

      const section = await prisma.serviceSection.upsert({
        where: { key },
        update: { title, titleEn, description, imageUrl },
        create: { key, title, titleEn: titleEn ?? null, description: description ?? null, imageUrl: imageUrl ?? null },
      })
      return NextResponse.json(section)
    } catch (err) {
      console.error('[PUT /api/services] Error:', err)
      return NextResponse.json({ error: '服务器内部错误，请稍后重试' }, { status: 500 })
    }
  }
})
