import { NextResponse } from 'next/server'

export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'

// POST /api/org/unbind → 清除 org_code Cookie（切换/解绑服务机构）
export async function POST() {
  const res = NextResponse.json({ ok: true })
  res.cookies.set('org_code', '', {
    httpOnly: false,
    sameSite: 'lax',
    secure: process.env.NODE_ENV === 'production',
    maxAge: 0,
    path: '/',
  })
  return res
}
