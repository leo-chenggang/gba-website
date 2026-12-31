import { NextRequest, NextResponse } from 'next/server'
import bcrypt from 'bcryptjs'
import { v4 as uuid } from 'uuid'
import prisma from '@/lib/prisma'
import { withRouteHandler } from '@/lib/api-handler'

export async function GET() {
  const accounts = await prisma.partnerAccount.findMany({
    orderBy: { createdAt: 'desc' },
    select: {
      id: true, email: true, companyName: true, accessCode: true,
      isActive: true, lastLoginAt: true, createdAt: true,
    },
  })
  return NextResponse.json(accounts)
}

export const POST = withRouteHandler({
  auth: { mode: 'admin' },
  handler: async ({ req }) => {
    try {
      const { email, password, companyName } = await req.json()
      if (!email || !password || !companyName) {
        return NextResponse.json({ error: '邮箱、密码、公司名均为必填项' }, { status: 400 })
      }
      const passwordHash = await bcrypt.hash(password, 10)
      const accessCode = uuid().slice(0, 8).toUpperCase()
      const account = await prisma.partnerAccount.create({
        data: { email, passwordHash, companyName, accessCode },
      })
      return NextResponse.json(account, { status: 201 })
    } catch (err: any) {
      if (err?.code === 'P2002') {
        return NextResponse.json({ error: '该邮箱已存在' }, { status: 409 })
      }
      console.error('[POST /api/admin/partner-accounts] Error:', err)
      return NextResponse.json({ error: '服务器内部错误，请稍后重试' }, { status: 500 })
    }
  }
})
