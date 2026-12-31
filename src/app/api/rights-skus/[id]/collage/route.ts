import { NextRequest } from 'next/server'
import prisma from '@/lib/prisma'
import sharp from 'sharp'
import fs from 'fs/promises'
import path from 'path'
import { safeFetch } from '@/lib/security/safe-fetch'

export const dynamic = 'force-dynamic'
export const runtime = 'nodejs'

async function fetchBuffer(url: string): Promise<Buffer | null> {
  try {
    // SSRF 修复：本地盘直读（路径越界断言），外链走 safeFetch 白名单
    if (url.startsWith('/uploads/')) {
      const UPLOAD_ROOT = path.resolve(process.cwd(), 'public', 'uploads')
      const relative = url.replace(/^\/uploads\//, '')
      const target = path.resolve(UPLOAD_ROOT, relative)
      if (!target.startsWith(UPLOAD_ROOT + path.sep)) return null
      return await fs.readFile(target)
    }
    const hosts = (process.env.TRUSTED_IMAGE_HOSTS || 'mmbiz.qpic.cn,mmbiz.qlogo.cn')
      .split(',').map((s) => s.trim()).filter(Boolean)
    const { buffer } = await safeFetch(url, {
      allowedHosts: new Set(hosts),
      maxBytes: 10 * 1024 * 1024,
      timeoutMs: 8000,
    })
    return buffer
  } catch {
    return null
  }
}

// 无图标准化医疗占位卡（SVG → sharp）
function placeholderCard(text: string, sub: string, w: number, h: number, color: string): Buffer {
  const fs = Math.max(14, Math.floor(w / 12))
  const svg = `<svg width="${w}" height="${h}" xmlns="http://www.w3.org/2000/svg">
    <rect width="100%" height="100%" fill="#F6F8FA"/>
    <rect width="100%" height="${Math.max(4, Math.floor(h * 0.012))}" fill="#0F2D52"/>
    <text x="50%" y="46%" font-family="PingFang SC, Microsoft YaHei, sans-serif" font-size="${fs}" font-weight="bold" fill="#0F2D52" text-anchor="middle">${text.slice(0, 24)}</text>
    <text x="50%" y="66%" font-family="PingFang SC, sans-serif" font-size="${Math.floor(fs * 0.72)}" fill="${color}" text-anchor="middle">${sub}</text>
    <text x="50%" y="80%" font-family="PingFang SC, sans-serif" font-size="${Math.floor(fs * 0.5)}" fill="#9CA3AF" text-anchor="middle">实盒影像更新中</text>
  </svg>`
  return Buffer.from(svg)
}

// 图片预处理（contain + 白底，统一尺寸）
async function prep(img: Buffer, w: number, h: number): Promise<Buffer> {
  return sharp(img).resize(w, h, { fit: 'contain', background: '#FFFFFF' }).toBuffer()
}

export async function GET(_req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const sku = await prisma.rightsSku.findFirst({
    where: { id: Number(id), deletedAt: null },
    include: { drugFamily: true },
  })
  if (!sku) return new Response('not found', { status: 404 })

  const fam = sku.drugFamily

  // 收集包内单品（处方药 + 器械 + 膳食补充 + OTC）
  const items: { img: Buffer | null; label: string; sub: string; color: string }[] = []
  const rxImg = fam.imageUrl ? await fetchBuffer(fam.imageUrl) : null
  items.push({
    img: rxImg,
    label: fam.hkBrandName,
    sub: fam.regNos?.split(',')[0] || 'HK',
    color: '#DC2626',
  })
  if (sku.hasEr1) items.push({ img: null, label: '乐普 ER1 心口贴', sub: '器械', color: '#00A896' })
  if (sku.supplement) items.push({ img: null, label: sku.supplement.split('×')[0].trim(), sub: '膳食补充', color: '#D97706' })
  if (sku.otc) items.push({ img: null, label: sku.otc.split('×')[0].trim(), sub: 'OTC', color: '#0D2B4E' })

  const n = Math.min(items.length, 4)
  const SIZE = 800
  const GAP = 20

  type Cell = { input: Buffer; left: number; top: number }
  let cells: { item: (typeof items)[number]; w: number; h: number; left: number; top: number }[] = []

  if (n === 1) {
    cells = [{ item: items[0], w: SIZE - 40, h: SIZE - 40, left: 20, top: 20 }]
  } else if (n === 2) {
    const w = (SIZE - GAP * 3) / 2
    const h = SIZE - GAP * 2
    cells = [
      { item: items[0], w, h, left: GAP, top: GAP },
      { item: items[1], w, h, left: GAP * 2 + w, top: GAP },
    ]
  } else if (n === 3) {
    const mainW = Math.floor(SIZE * 0.6) - GAP * 2
    const mainH = SIZE - GAP * 2
    const sideW = SIZE - mainW - GAP * 3
    const sideH = (SIZE - GAP * 3) / 2
    cells = [
      { item: items[0], w: mainW, h: mainH, left: GAP, top: GAP },
      { item: items[1], w: sideW, h: sideH, left: GAP * 2 + mainW, top: GAP },
      { item: items[2], w: sideW, h: sideH, left: GAP * 2 + mainW, top: GAP * 2 + sideH },
    ]
  } else {
    const w = (SIZE - GAP * 3) / 2
    const h = (SIZE - GAP * 3) / 2
    cells = items.slice(0, 4).map((item, i) => ({
      item,
      w,
      h,
      left: GAP + (i % 2) * (w + GAP),
      top: GAP + Math.floor(i / 2) * (h + GAP),
    }))
  }

  const composites: { input: Buffer; left: number; top: number }[] = []
  for (const c of cells) {
    const base = c.item.img || placeholderCard(c.item.label, c.item.sub, c.w, c.h, c.item.color)
    composites.push({ input: await prep(base, c.w, c.h), left: c.left, top: c.top })
  }

  const canvas = sharp({ create: { width: SIZE, height: SIZE, channels: 4, background: '#FFFFFF' } })
  const out = await canvas.composite(composites).png().toBuffer()

  return new Response(out, {
    headers: {
      'Content-Type': 'image/png',
      'Cache-Control': 'public, max-age=3600, s-maxage=86400',
    },
  })
}
