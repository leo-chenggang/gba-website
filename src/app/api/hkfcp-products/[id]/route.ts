import { NextRequest, NextResponse } from 'next/server'
import prisma from '@/lib/prisma'
import { withRouteHandler } from '@/lib/api-handler'

// PUT — 编辑药品文字（药名/功能描述）与图片
export const PUT = withRouteHandler({
  auth: { mode: 'admin' },
  handler: async ({ req, params }) => {
    const { id: idStr } = params
    const id = parseInt(idStr)
    if (isNaN(id)) return NextResponse.json({ error: '无效ID' }, { status: 400 })

    try {
      const body = await req.json()
      const { name, imageUrl, description } = body

      if (!name || !String(name).trim()) {
        return NextResponse.json({ error: '药名不能为空' }, { status: 400 })
      }

      const product = await prisma.hkfcpProduct.update({
        where: { id },
        data: {
          name: String(name).trim(),
          imageUrl: imageUrl || null,
          description: description || null,
        },
      })
      return NextResponse.json(product)
    } catch (err) {
      console.error('[PUT /api/hkfcp-products/[id]] Error:', err)
      return NextResponse.json({ error: '服务器内部错误，请稍后重试' }, { status: 500 })
    }
  }
})
