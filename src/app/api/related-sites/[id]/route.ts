import { NextRequest, NextResponse } from 'next/server'
import prisma from '@/lib/prisma'
import { normalizeUrl } from '@/lib/url'
import { withRouteHandler } from '@/lib/api-handler'

export const PUT = withRouteHandler({
  auth: { mode: 'admin' },
  handler: async ({ req, params }) => {
    const { id: idStr } = params
    const id = parseInt(idStr)
    if (isNaN(id)) return NextResponse.json({ error: '无效ID' }, { status: 400 })
    try {
      const { name, nameEn, domain, url, logoUrl, description, sortOrder, isActive } = await req.json()
      if (!name) return NextResponse.json({ error: '名称为必填项' }, { status: 400 })
      if (!url) return NextResponse.json({ error: '链接地址为必填项' }, { status: 400 })
      const site = await prisma.relatedSite.update({
        where: { id },
        data: { name, nameEn, domain, url: normalizeUrl(url), logoUrl, description, sortOrder: sortOrder ?? 0, isActive },
      })
      return NextResponse.json(site)
    } catch (err) {
      console.error('[PUT /api/related-sites/[id]] Error:', err)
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
      await prisma.relatedSite.delete({ where: { id } })
      return NextResponse.json({ ok: true })
    } catch (err) {
      console.error('[DELETE /api/related-sites/[id]] Error:', err)
      return NextResponse.json({ error: '服务器内部错误，请稍后重试' }, { status: 500 })
    }
  }
})
