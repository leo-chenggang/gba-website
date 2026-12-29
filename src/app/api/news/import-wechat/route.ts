import { NextRequest, NextResponse } from 'next/server'
import fs from 'fs/promises'
import path from 'path'
import type { ContentBlock } from '@/lib/contentBlocks'

export const dynamic = 'force-dynamic'
export const runtime = 'nodejs'

function decodeEntities(s: string): string {
  return s
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&nbsp;/g, ' ')
}

function stripTags(html: string): string {
  return decodeEntities(html.replace(/<[^>]*>/g, '').replace(/\s+/g, ' ').trim())
}

// 微信图片防盗链转存到本地
async function downloadWechatImage(url: string): Promise<string | null> {
  try {
    const res = await fetch(url, {
      headers: { Referer: 'https://mp.weixin.qq.com/', 'User-Agent': 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7)' },
      signal: AbortSignal.timeout(15000),
    })
    if (!res.ok) return null
    const buf = Buffer.from(await res.arrayBuffer())
    if (buf.length < 100) return null
    const ext = url.toLowerCase().includes('.gif') ? 'gif' : 'jpg'
    const filename = `wechat-${Date.now()}-${Math.random().toString(36).slice(2, 8)}.${ext}`
    const dir = path.join(process.cwd(), 'public', 'uploads', 'news')
    await fs.mkdir(dir, { recursive: true })
    await fs.writeFile(path.join(dir, filename), buf)
    return `/uploads/news/${filename}`
  } catch {
    return null
  }
}

export async function POST(req: NextRequest) {
  const { url } = await req.json().catch(() => ({ url: '' }))
  if (!url || !url.includes('mp.weixin.qq.com')) {
    return NextResponse.json({ error: '请输入有效的微信公众号文章链接' }, { status: 400 })
  }

  try {
    const res = await fetch(url, {
      headers: { 'User-Agent': 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120 Safari/537.36' },
      signal: AbortSignal.timeout(20000),
      redirect: 'follow',
    })
    if (!res.ok) {
      return NextResponse.json({ error: `微信页面抓取失败 HTTP ${res.status}（微信可能限制自动访问，请尝试「全文复制粘贴」方式）` }, { status: 502 })
    }
    const html = await res.text()

    // 提取标题
    const titleMatch = html.match(/<h1[^>]*class="[^"]*rich_media_title[^"]*"[^>]*>([\s\S]*?)<\/h1>/) || html.match(/<meta[^>]*property="og:title"[^>]*content="([^"]+)"/)
    const title = titleMatch ? stripTags(titleMatch[1] || '') : ''

    // 提取封面
    const coverMatch = html.match(/<meta[^>]*property="og:image"[^>]*content="([^"]+)"/) || html.match(/msg_cdn_url\s*=\s*['"]([^'"]+)['"]/)
    const coverRaw = coverMatch ? coverMatch[1] : ''

    // 提取摘要
    const summaryMatch = html.match(/<meta[^>]*name="description"[^>]*content="([^"]+)"/)
    const summary = summaryMatch ? decodeEntities(summaryMatch[1]) : ''

    // 提取正文
    const bodyMatch = html.match(/<div[^>]*id="js_content"[^>]*>([\s\S]*?)<\/div>\s*<\/div>\s*<script/)
      || html.match(/<div[^>]*class="rich_media_content[^"]*"[^>]*>([\s\S]*?)<\/div>/)
    const bodyHtml = bodyMatch ? bodyMatch[1] : html

    // 清洗：去 script/style
    const cleaned = bodyHtml.replace(/<script[\s\S]*?<\/script>/g, '').replace(/<style[\s\S]*?<\/style>/g, '')

    // 解析为块：图片占位 + 段落分割 + 标题识别
    const blocks: ContentBlock[] = []
    const imgUrls: string[] = []
    const withPlaceholder = cleaned.replace(/<img[^>]*?(?:data-src|src)="([^"]+)"/g, (_full, src: string) => {
      const u = src.replace(/&amp;/g, '&')
      if (u.includes('mmbiz') || u.startsWith('http')) imgUrls.push(u)
      return '\n[[IMG]]\n'
    })

    // 图片转存
    const localImages: string[] = []
    for (const u of imgUrls.slice(0, 30)) {
      const local = await downloadWechatImage(u)
      localImages.push(local || u)
    }

    // 按 [[IMG]] 分割文本片段，图片插入到正确位置
    const textSegments = withPlaceholder.split('[[IMG]]')
    let imgIdx = 0
    for (const seg of textSegments) {
      const text = seg
        .replace(/<(p|section|div|br|li|h[1-6]|ul|ol|blockquote|figure)[^>]*>/g, '\n')
        .replace(/<[^>]*>/g, '')
        .replace(/&nbsp;/g, ' ')
        .replace(/&amp;/g, '&')
        .replace(/&lt;/g, '<')
        .replace(/&gt;/g, '>')
      const paras = text.split('\n').map((s) => s.trim()).filter((s) => s.length > 0)
      for (const p of paras) {
        if (p.length < 32 && !/[。，！？；：]/.test(p)) {
          blocks.push({ type: 'h2', text: p })
        } else {
          blocks.push({ type: 'paragraph', html: p })
        }
      }
      if (imgIdx < localImages.length) {
        blocks.push({ type: 'image', url: localImages[imgIdx], caption: '', layout: 'full' })
        imgIdx++
      }
    }

    // 封面转存
    let coverImageUrl = ''
    if (coverRaw && coverRaw.startsWith('http')) {
      coverImageUrl = (await downloadWechatImage(coverRaw)) || ''
    }

    return NextResponse.json({
      title,
      coverImageUrl,
      summary,
      blocks,
      imageCount: localImages.length,
      note: localImages.length > 0 && localImages.some((u) => !u.startsWith('/uploads/')) ? '部分图片转存失败，请检查' : undefined,
    })
  } catch (err) {
    return NextResponse.json({ error: '抓取失败：' + String(err) }, { status: 500 })
  }
}
