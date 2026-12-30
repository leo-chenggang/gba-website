import { NextRequest, NextResponse } from 'next/server'
import bcrypt from 'bcryptjs'
import prisma from '@/lib/prisma'
import { signPharmacistToken } from '@/lib/pharmacist-auth'

export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'

// POST /api/pharmacist/auth/login → 药剂师邮箱+密码登录，签发 pharmacist_session Cookie
export async function POST(req: NextRequest) {
  let body: { email?: string; password?: string }
  try {
    body = await req.json()
  } catch {
    return NextResponse.json({ error: '请求格式错误' }, { status: 400 })
  }

  const email = String(body.email || '').trim().toLowerCase()
  const password = String(body.password || '')
  if (!email || !password) {
    return NextResponse.json({ error: '请填写邮箱和密码' }, { status: 400 })
  }

  const user = await prisma.pharmacistUser.findUnique({ where: { email } })
  if (!user || !user.isActive || !bcrypt.compareSync(password, user.passwordHash)) {
    return NextResponse.json({ error: '邮箱或密码错误，或账号已停用' }, { status: 401 })
  }

  await prisma.pharmacistUser.update({ where: { id: user.id }, data: { lastLoginAt: new Date() } })

  const token = signPharmacistToken({
    id: user.id,
    email: user.email,
    displayName: user.displayName,
    role: user.role,
  })

  const res = NextResponse.json({ ok: true, displayName: user.displayName, role: user.role })
  res.cookies.set('pharmacist_session', token, {
    httpOnly: true,
    sameSite: 'lax',
    secure: process.env.NODE_ENV === 'production',
    maxAge: 7 * 24 * 3600,
    path: '/',
  })
  return res
}
