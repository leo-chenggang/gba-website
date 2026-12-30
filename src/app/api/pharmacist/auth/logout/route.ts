import { NextResponse } from 'next/server'

export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'

// POST /api/pharmacist/auth/logout → 清除 pharmacist_session Cookie
export async function POST() {
  const res = NextResponse.json({ ok: true })
  res.cookies.set('pharmacist_session', '', { maxAge: 0, path: '/' })
  return res
}
