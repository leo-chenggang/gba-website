import { NextRequest, NextResponse } from 'next/server'
import prisma from '@/lib/prisma'

export async function POST(req: NextRequest) {
  try {
    const body = await req.json()
    const { name, fromEmail, message } = body

    if (!name || !fromEmail || !message) {
      return NextResponse.json({ error: '请填写完整信息' }, { status: 400 })
    }

    await prisma.contactMessage.create({
      data: { name, email: fromEmail, message },
    })

    return NextResponse.json({ success: true })
  } catch (err) {
    console.error('[POST /api/contact] Error:', err)
    return NextResponse.json({ error: '发送失败' }, { status: 500 })
  }
}

// 後台讀取
export async function GET() {
  const messages = await prisma.contactMessage.findMany({
    orderBy: { createdAt: 'desc' },
  })
  return NextResponse.json(messages)
}
