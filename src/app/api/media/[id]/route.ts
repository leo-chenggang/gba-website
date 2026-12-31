import { NextResponse } from 'next/server'
import { unlink } from 'fs/promises'
import path from 'path'
import prisma from '@/lib/prisma'
import { withRouteHandler } from '@/lib/api-handler'
import { AppError } from '@/lib/errors'

// DELETE 媒体（P0 修复：admin 鉴权 + 路径遍历越界断言）
export const DELETE = withRouteHandler({
  auth: { mode: 'admin' },
  handler: async ({ params }) => {
    const id = parseInt(params.id || '')
    if (isNaN(id)) throw new AppError('VALIDATION_ERROR', '无效ID', 400)

    const file = await prisma.mediaFile.findUnique({ where: { id } })
    if (!file) throw new AppError('NOT_FOUND', '未找到', 404)

    // 删除磁盘文件：UPLOAD_ROOT 前缀越界断言（防 ../ 路径遍历）
    try {
      const UPLOAD_ROOT = path.resolve(process.cwd(), 'public', 'uploads')
      const relative = file.url.replace(/^\/uploads\//, '')
      const target = path.resolve(UPLOAD_ROOT, relative)
      if (!target.startsWith(UPLOAD_ROOT + path.sep)) {
        throw new AppError('INVALID_PATH', '非法文件路径', 400)
      }
      await unlink(target)
    } catch (e) {
      if (e instanceof AppError) throw e
      // 磁盘文件不存在时忽略
    }

    await prisma.mediaFile.delete({ where: { id } })
    return NextResponse.json({ success: true })
  },
})
