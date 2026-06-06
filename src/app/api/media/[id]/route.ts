import { NextRequest, NextResponse } from 'next/server'
import { unlink } from 'fs/promises'
import path from 'path'
import prisma from '@/lib/prisma'

type Ctx = { params: Promise<{ id: string }> }

export async function DELETE(_: NextRequest, { params }: Ctx) {
  const { id: idStr } = await params
  const id = parseInt(idStr)
  if (isNaN(id)) return NextResponse.json({ error: '无效ID' }, { status: 400 })

  const file = await prisma.mediaFile.findUnique({ where: { id } })
  if (!file) return NextResponse.json({ error: '未找到' }, { status: 404 })

  // 删除磁盘文件
  try {
    const filePath = path.join(process.cwd(), 'public', file.url)
    await unlink(filePath)
  } catch {
    // 文件不存在时忽略
  }

  await prisma.mediaFile.delete({ where: { id } })
  return NextResponse.json({ success: true })
}