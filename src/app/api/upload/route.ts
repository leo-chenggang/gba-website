import { NextRequest, NextResponse } from 'next/server'
import { saveUploadedFile } from '@/lib/upload'
import prisma from '@/lib/prisma'

export async function POST(req: NextRequest) {
  const formData = await req.formData()
  const file     = formData.get('file') as File | null
  const folder   = (formData.get('folder') as string) || 'misc'

  if (!file) {
    return NextResponse.json({ error: '未收到文件' }, { status: 400 })
  }

  // 类型校验
  const allowed = [
    'image/jpeg', 'image/png', 'image/webp', 'image/gif', 'image/svg+xml',
    'image/bmp', 'image/tiff',
    'application/pdf',
  ]
  if (!allowed.includes(file.type)) {
    return NextResponse.json({ error: '仅支持 JPG/PNG/WebP/GIF/SVG/BMP/TIFF/PDF' }, { status: 400 })
  }

  // 大小校验 20MB
  if (file.size > 20 * 1024 * 1024) {
    return NextResponse.json({ error: '文件不能超过 20MB' }, { status: 400 })
  }

  const url = await saveUploadedFile(file, folder)

  // 写入媒体库
  await prisma.mediaFile.create({
    data: {
      filename: file.name,
      url,
      mimeType: file.type,
      size:     file.size,
      folder,
    },
  })

  return NextResponse.json({ url }, { status: 201 })
}
