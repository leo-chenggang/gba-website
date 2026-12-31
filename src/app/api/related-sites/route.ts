import { NextRequest, NextResponse } from 'next/server'
import prisma from '@/lib/prisma'
import { normalizeUrl } from '@/lib/url'
import { withRouteHandler } from '@/lib/api-handler'

// 前台只返回启用的相关网站（软删过滤 isActive）；?all=1 供后台查全部（含停用）
export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url)
  const all = searchParams.get('all') === '1'
  const sites = await prisma.relatedSite.findMany({
    where: all ? undefined : { isActive: true },
    orderBy: { sortOrder: 'asc' },
  })
  return NextResponse.json(sites)
}

export const POST = withRouteHandler({
  auth: { mode: 'admin' },
  handler: async ({ req }) => {
    try {
      const body = await req.json()
      const { name, nameEn, domain, url, logoUrl, description, sortOrder } = body
      if (!name) return NextResponse.json({ error: '名称为必填项' }, { status: 400 })
      if (!url) return NextResponse.json({ error: '链接地址为必填项' }, { status: 400 })
      const site = await prisma.relatedSite.create({
        data: { name, nameEn, domain, url: normalizeUrl(url), logoUrl, description, sortOrder: sortOrder ?? 0 },
      })
      return NextResponse.json(site, { status: 201 })
    } catch (err) {
      console.error('[POST /api/related-sites] Error:', err)
      return NextResponse.json({ error: '服务器内部错误，请稍后重试' }, { status: 500 })
    }
  }
})
