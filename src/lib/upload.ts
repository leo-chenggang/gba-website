import { writeFile, mkdir } from 'fs/promises'
import path from 'path'
import { v4 as uuid } from 'uuid'

export async function saveUploadedFile(
  file: File,
  folder: string = 'misc'
): Promise<string> {
  const bytes  = await file.arrayBuffer()
  const buffer = Buffer.from(bytes)

  const ext      = path.extname(file.name) || '.jpg'
  const filename = `${uuid()}${ext}`
  const dir      = path.join(process.cwd(), 'public', 'uploads', folder)

  await mkdir(dir, { recursive: true })
  await writeFile(path.join(dir, filename), buffer)

  return `/uploads/${folder}/${filename}`
}
