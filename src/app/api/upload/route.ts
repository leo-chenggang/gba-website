import { NextRequest, NextResponse } from 'next/server'
import { saveUploadedFile } from '@/lib/upload'
import prisma from '@/lib/prisma'
import { withRouteHandler } from '@/lib/api-handler'
import { detectFileType } from '@/lib/security/magic-bytes'
import { UploadFolderSchema } from '@/lib/validators/common.schema'
import { AppError } from '@/lib/errors'

// POST 上传（P0 修复：admin 鉴权 + magic bytes + folder 枚举白名单 + 拒收 SVG + 体积分级）
export const POST = withRouteHandler({
  auth: { mode: 'admin' },
  handler: async ({ req }) => {
    const formData = await req.formData()
    const file = formData.get('file') as File | null
    const folderRaw = (formData.get('folder') as string) || 'misc'

    if (!file) throw new AppError('VALIDATION_ERROR', '未收到文件', 400)

    // folder 严格枚举白名单（拒 .. / \ 与未知目录）
    const folderParsed = UploadFolderSchema.safeParse(folderRaw)
    if (!folderParsed.success) {
      throw new AppError('VALIDATION_ERROR', '非法上传目录', 400)
    }

    // 真实文件头（Magic Bytes）校验：禁止仅信任前端 file.type
    const buffer = Buffer.from(await file.arrayBuffer())
    const detected = detectFileType(buffer)

    // 拒收 SVG（可内嵌 <script> 触发同源 XSS）
    const allowedTypes = new Set(['jpeg', 'png', 'webp', 'gif', 'pdf'])
    if (!allowedTypes.has(detected)) {
      throw new AppError('VALIDATION_ERROR', '仅支持 JPG/PNG/WebP/GIF/PDF，且文件头必须与类型一致', 400)
    }

    // 体积分级限制：图片 <= 8MB，PDF <= 15MB
    const isPdf = detected === 'pdf'
    const maxBytes = isPdf ? 15 * 1024 * 1024 : 8 * 1024 * 1024
    if (file.size > maxBytes) {
      throw new AppError('PAYLOAD_TOO_LARGE', isPdf ? 'PDF 不能超过 15MB' : '图片不能超过 8MB', 413)
    }

    const url = await saveUploadedFile(file, folderParsed.data)

    await prisma.mediaFile.create({
      data: {
        filename: file.name,
        url,
        mimeType: file.type,
        size: file.size,
        folder: folderParsed.data,
      },
    })

    return NextResponse.json({ url }, { status: 201 })
  },
})
