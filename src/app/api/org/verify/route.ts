import { NextRequest, NextResponse } from 'next/server'
import prisma from '@/lib/prisma'
import { checkRateLimit } from '@/lib/rate-limit'

export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'

// GET /api/org/verify?code=XXX → 校验机构码 + 写 org_code Cookie（白标换肤 + C端对话准入）
export async function GET(req: NextRequest) {
  const ip = (req.headers.get('x-forwarded-for') || '').split(',')[0].trim() || 'unknown'
  const rl = checkRateLimit(`org-verify:${ip}`, 20, 60)
  if (!rl.allowed) {
    return NextResponse.json({ valid: false, error: '请求过于频繁，请稍后再试' }, { status: 429 })
  }

  const code = (req.nextUrl.searchParams.get('code') || '').trim().toUpperCase()
  if (!code || code.length > 30) {
    return NextResponse.json({ valid: false, error: '机构码格式无效' }, { status: 404 })
  }

  const org = await prisma.referralPartner.findUnique({ where: { code } })
  if (!org || !org.isActive) {
    return NextResponse.json({ valid: false, error: '该机构管理码无效或已暂停，请联系您的专属服务顾问' }, { status: 404 })
  }

  const res = NextResponse.json({
    valid: true,
    org: {
      code: org.code,
      brandName: org.brandName,
      logoUrl: org.logoUrl,
      primaryColor: org.primaryColor,
      accentColor: org.accentColor,
      welcomeMessage: org.welcomeMessage,
      supportPhone: org.supportPhone,
      allowedSkuIds: org.allowedSkuIds,
    },
  })

  // 写 org_code Cookie（非敏感展示型：httpOnly false 便于前端读取；30 天；生产 HTTPS 才 secure）
  res.cookies.set('org_code', org.code || code, {
    httpOnly: false,
    sameSite: 'lax',
    secure: process.env.NODE_ENV === 'production',
    maxAge: 30 * 24 * 3600,
    path: '/',
  })
  return res
}
