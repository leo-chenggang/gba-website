import { NextRequest, NextResponse } from 'next/server'
import prisma from '@/lib/prisma'
import pinyin from 'pinyin'
import { withRouteHandler } from '@/lib/api-handler'

function generateMemberSlug(name: string, nameEn?: string | null): string {
  if (nameEn && nameEn.trim()) {
    return nameEn.toLowerCase().replace(/\s+/g, '-').replace(/[^\w-]/g, '')
  }
  const py = pinyin(name, { style: pinyin.STYLE_NORMAL, heteronym: false })
    .map((seg: string[]) => seg[0])
    .join('-')
  return py.toLowerCase().replace(/[^\w-]/g, '')
}

export async function GET() {
  const members = await prisma.teamMember.findMany({
    orderBy: { sortOrder: 'asc' },
  })
  return NextResponse.json(members)
}

export const POST = withRouteHandler({
  auth: { mode: 'admin' },
  handler: async ({ req }) => {
    try {
      const body = await req.json()
      const { name, nameEn, title, titleEn, category, bio, photoUrl, specialties, sortOrder } = body

      if (!name) {
        return NextResponse.json({ error: '姓名为必填项' }, { status: 400 })
      }

      const baseSlug = generateMemberSlug(name, nameEn)
      const slug = `${baseSlug}-${Date.now()}`

      const member = await prisma.teamMember.create({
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
          slug,
        },
      })
      return NextResponse.json(member, { status: 201 })
    } catch (err) {
      console.error('[POST /api/team] Error:', err)
      return NextResponse.json({ error: '服务器内部错误，请稍后重试' }, { status: 500 })
    }
  }
})
