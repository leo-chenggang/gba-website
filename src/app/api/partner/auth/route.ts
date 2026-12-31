import { NextRequest, NextResponse } from 'next/server'
import bcrypt from 'bcryptjs'
import prisma from '@/lib/prisma'
import { signPartnerToken, PARTNER_SESSION_COOKIE } from '@/lib/partner-auth'

export async function POST(req: NextRequest) {
  try {
    const { email, password, accessCode } = await req.json()

    // 支持邮箱+密码 或 授权码 两种登录方式
    let account = null
    if (email) {
      account = await prisma.partnerAccount.findUnique({ where: { email } })
    } else if (accessCode) {
      account = await prisma.partnerAccount.findUnique({ where: { accessCode } })
    }

    if (!account) {
      return NextResponse.json({ error: '账号或授权码不存在' }, { status: 401 })
    }
    if (!account.isActive) {
      return NextResponse.json({ error: '该账号已被禁用，请联系管理员' }, { status: 403 })
    }

    // 授权码登录：直接通过；邮箱登录：校验密码
    if (email) {
      const valid = await bcrypt.compare(password || '', account.passwordHash)
      if (!valid) {
        return NextResponse.json({ error: '密码错误' }, { status: 401 })
      }
    }

    // 记录登录日志
    const ip = req.headers.get('x-forwarded-for')?.split(',')[0]?.trim() || null
    const ua = req.headers.get('user-agent') || null
    await prisma.complianceAccessLog.create({
      data: { partnerAccountId: account.id, ip, userAgent: ua, action: 'login' },
    })
    await prisma.partnerAccount.update({
      where: { id: account.id },
      data: { lastLoginAt: new Date() },
    })

    const token = signPartnerToken({
      accountId: account.id,
      email: account.email,
      companyName: account.companyName,
    })

    const res = NextResponse.json({ success: true, companyName: account.companyName })
    res.cookies.set(PARTNER_SESSION_COOKIE, token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      maxAge: 60 * 60 * 24 * 7,
      path: '/',
    })
    return res
  } catch (err) {
    console.error('[POST /api/partner/auth] Error:', err)
    return NextResponse.json({ error: '服务器内部错误，请稍后重试' }, { status: 500 })
  }
}

export async function DELETE() {
  const res = NextResponse.json({ success: true })
  res.cookies.delete(PARTNER_SESSION_COOKIE)
  return res
}
