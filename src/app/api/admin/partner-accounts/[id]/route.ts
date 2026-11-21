import { NextRequest, NextResponse } from 'next/server'
import bcrypt from 'bcryptjs'
import { v4 as uuid } from 'uuid'
import prisma from '@/lib/prisma'

export async function PUT(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params
    const body = await req.json()
    const data: any = {}
    if (body.companyName !== undefined) data.companyName = body.companyName
    if (body.isActive !== undefined) data.isActive = body.isActive
    if (body.password) data.passwordHash = await bcrypt.hash(body.password, 10)
    const account = await prisma.partnerAccount.update({
      where: { id: Number(id) },
      data,
      select: { id: true, email: true, companyName: true, accessCode: true, isActive: true },
    })
    return NextResponse.json(account)
  } catch (err) {
    console.error('[PUT /api/admin/partner-accounts/:id] Error:', err)
    return NextResponse.json({ error: String(err) }, { status: 500 })
  }
}

export async function DELETE(_req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params
    // 软删除：禁用账号而非物理删除，保留审计日志
    await prisma.partnerAccount.update({
      where: { id: Number(id) },
      data: { isActive: false },
    })
    return NextResponse.json({ success: true })
  } catch (err) {
    console.error('[DELETE /api/admin/partner-accounts/:id] Error:', err)
    return NextResponse.json({ error: String(err) }, { status: 500 })
  }
}
