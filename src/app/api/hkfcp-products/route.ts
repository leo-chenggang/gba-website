import { NextRequest, NextResponse } from 'next/server'
import prisma from '@/lib/prisma'

// GET — 搜索药品列表（支持关键词搜索 + 分页）
export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url)
  const q = searchParams.get('q')?.trim() || ''
  const page = Math.max(parseInt(searchParams.get('page') || '1'), 1)
  const pageSize = Math.min(parseInt(searchParams.get('pageSize') || '20'), 100)

  const where = q ? { name: { contains: q } } : {}

  const [total, products] = await Promise.all([
    prisma.hkfcpProduct.count({ where }),
    prisma.hkfcpProduct.findMany({
      where,
      orderBy: { id: 'asc' },
      skip: (page - 1) * pageSize,
      take: pageSize,
    }),
  ])

  return NextResponse.json({ total, page, pageSize, products })
}
