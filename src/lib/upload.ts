import { writeFile, mkdir } from 'fs/promises'
import path from 'path'
import { v4 as uuid } from 'uuid'
import sharp from 'sharp'

export async function saveUploadedFile(
  file: File,
  folder: string = 'misc'
): Promise<string> {
  const bytes  = await file.arrayBuffer()
  let buffer  = Buffer.from(bytes)

  const rawExt = path.extname(file.name) || '.jpg'
  let ext = rawExt

  // 图片处理：EXIF 正图 + 转 WebP（对齐手册三铁律②：EXIF orientation 正图）
  // SVG/GIF 保持原样（动画/矢量）
  if (
    file.type.startsWith('image/') &&
    file.type !== 'image/svg+xml' &&
    file.type !== 'image/gif'
  ) {
    try {
      buffer = await sharp(buffer)
        .rotate()                       // 自动按 EXIF orientation 正图
        .resize({ width: 2000, height: 2000, fit: 'inside', withoutEnlargement: true }) // 限宽/高 2000，防超大图超 200KB
        .webp({ quality: 80 })          // 转 WebP 压缩（减 66-89%）
        .toBuffer()
      ext = '.webp'
    } catch {
      // sharp 处理失败则用原图（保留原始扩展名）
      buffer = Buffer.from(bytes)
    }
  }

  const filename = `${uuid()}${ext}`
  const dir      = path.join(process.cwd(), 'public', 'uploads', folder)

  await mkdir(dir, { recursive: true })
  await writeFile(path.join(dir, filename), buffer)

  return `/uploads/${folder}/${filename}`
}
