import { NextRequest, NextResponse } from 'next/server'
import prisma from '@/lib/prisma'
import { withRouteHandler } from '@/lib/api-handler'

// 推薦機構名單（B2B2C 轉介溯源）—— 後台 CRUD（機構名 + 機構代碼）
// 前台表單不再讀取下拉，改為用戶手動填寫機構代碼；此 GET 供後台管理（all=1 查全部）使用

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url)
  const all = searchParams.get('all') === '1' // all=1 供後台查全部（含停用）
  const list = await prisma.referralPartner.findMany({
    where: all ? undefined : { isActive: true },
    orderBy: { sortOrder: 'asc' },
  })
  return NextResponse.json(list)
}

export const POST = withRouteHandler({
  auth: { mode: 'admin' },
  handler: async ({ req }) => {
    try {
      const body = await req.json()
      const { name, sortOrder, code, brandName, logoUrl, primaryColor, accentColor, allowedSkuIds } = body || {}
      if (!name || !String(name).trim()) return NextResponse.json({ error: '機構名為必填' }, { status: 400 })
      const codeS = code ? String(code).trim() : null
      // 機構代碼唯一性（選填，填了須唯一）
      if (codeS) {
        const dup = await prisma.referralPartner.findUnique({ where: { code: codeS } })
        if (dup) return NextResponse.json({ error: '機構代碼已存在' }, { status: 400 })
      }
      const row = await prisma.referralPartner.create({ data: { name: String(name).trim(), code: codeS, sortOrder: sortOrder ?? 0, brandName: brandName || null, logoUrl: logoUrl || null, primaryColor: /^#[0-9A-Fa-f]{6}$/.test(primaryColor || '') ? primaryColor : null, accentColor: /^#[0-9A-Fa-f]{6}$/.test(accentColor || '') ? accentColor : null, allowedSkuIds: allowedSkuIds || null } })
      return NextResponse.json(row, { status: 201 })
    } catch (err) {
      console.error('[POST /api/referral-partners] Error:', err)
      return NextResponse.json({ error: '服务器内部错误，请稍后重试' }, { status: 500 })
    }
  }
})

export const PUT = withRouteHandler({
  auth: { mode: 'admin' },
  handler: async ({ req }) => {
    try {
      const body = await req.json()
      const { id, name, sortOrder, isActive, code, brandName, logoUrl, primaryColor, accentColor, allowedSkuIds } = body || {}
      if (!id) return NextResponse.json({ error: '缺少 id' }, { status: 400 })
      // 機構代碼唯一性（改 code 時校驗，排除自身）
      const codeS = code === undefined ? undefined : (code ? String(code).trim() : null)
      if (codeS) {
        const dup = await prisma.referralPartner.findUnique({ where: { code: codeS } })
        if (dup && dup.id !== Number(id)) return NextResponse.json({ error: '機構代碼已存在' }, { status: 400 })
      }
      const row = await prisma.referralPartner.update({
        where: { id: Number(id) },
        data: {
          ...(name !== undefined && { name }),
          ...(codeS !== undefined && { code: codeS }),
          ...(sortOrder !== undefined && { sortOrder: Number(sortOrder) }),
          ...(isActive !== undefined && { isActive }),
          ...(brandName !== undefined && { brandName: brandName || null }),
          ...(logoUrl !== undefined && { logoUrl: logoUrl || null }),
          ...(primaryColor !== undefined && { primaryColor: /^#[0-9A-Fa-f]{6}$/.test(primaryColor || '') ? primaryColor : null }),
          ...(accentColor !== undefined && { accentColor: /^#[0-9A-Fa-f]{6}$/.test(accentColor || '') ? accentColor : null }),
          ...(allowedSkuIds !== undefined && { allowedSkuIds: allowedSkuIds || null }),
        },
      })
      return NextResponse.json(row)
    } catch (err) {
      console.error('[PUT /api/referral-partners] Error:', err)
      return NextResponse.json({ error: '服务器内部错误，请稍后重试' }, { status: 500 })
    }
  }
})

export const DELETE = withRouteHandler({
  auth: { mode: 'admin' },
  handler: async ({ req }) => {
    try {
      const id = new URL(req.url).searchParams.get('id')
      if (!id) return NextResponse.json({ error: '缺少 id' }, { status: 400 })
      await prisma.referralPartner.delete({ where: { id: Number(id) } })
      return NextResponse.json({ ok: true })
    } catch (err) {
      console.error('[DELETE /api/referral-partners] Error:', err)
      return NextResponse.json({ error: '服务器内部错误，请稍后重试' }, { status: 500 })
    }
  }
})
