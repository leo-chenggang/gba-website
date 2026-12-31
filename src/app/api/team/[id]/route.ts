import { NextRequest, NextResponse } from 'next/server'
import prisma from '@/lib/prisma'
import { withRouteHandler } from '@/lib/api-handler'

type Ctx = { params: Promise<{ id: string }> }

export async function GET(_: NextRequest, { params }: Ctx) {
  const { id: idStr } = await params
  const id = parseInt(idStr)
  if (isNaN(id)) return NextResponse.json({ error: '无效ID' }, { status: 400 })

  const member = await prisma.teamMember.findUnique({ where: { id } })
  if (!member) return NextResponse.json({ error: '未找到' }, { status: 404 })
  return NextResponse.json(member)
}

export const PUT = withRouteHandler({
  auth: { mode: 'admin' },
  handler: async ({ req, params }) => {
    const { id: idStr } = params
    const id = parseInt(idStr)
    if (isNaN(id)) return NextResponse.json({ error: '无效ID' }, { status: 400 })

    try {
      const body = await req.json()
      const { name, nameEn, title, titleEn, category, bio, photoUrl, specialties, sortOrder } = body

      const member = await prisma.teamMember.update({
        where: { id },
        data: {
          name,
          nameEn:      nameEn      ?? null,
          title,
          titleEn:     titleEn     ?? null,
          category,
          bio:         bio         ?? null,
          photoUrl:    photoUrl    ?? null,
          specialties: specialties ?? null,
          sortOrder:   sortOrder   ?? 0,
        },
      })
      return NextResponse.json(member)
    } catch (err) {
      console.error('[PUT /api/team/[id]] Error:', err)
      return NextResponse.json({ error: '服务器内部错误，请稍后重试' }, { status: 500 })
    }
  }
})

export const DELETE = withRouteHandler({
  auth: { mode: 'admin' },
  handler: async ({ params }) => {
    const { id: idStr } = params
    const id = parseInt(idStr)
    if (isNaN(id)) return NextResponse.json({ error: '无效ID' }, { status: 400 })

    try {
      await prisma.teamMember.delete({ where: { id } })
      return NextResponse.json({ success: true })
    } catch (err) {
      console.error('[DELETE /api/team/[id]] Error:', err)
      return NextResponse.json({ error: '服务器内部错误，请稍后重试' }, { status: 500 })
    }
  }
})
