import { NextRequest, NextResponse } from 'next/server'
import fs from 'fs/promises'
import path from 'path'
import type { ContentBlock } from '@/lib/contentBlocks'
import { safeFetch } from '@/lib/security/safe-fetch'
import { withRouteHandler } from '@/lib/api-handler'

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

// 标题识别：过滤纯数字/纯符号/作者署名/含分隔符的误判
function isHeading(text: string): boolean {
  const plain = stripTags(text)
  if (plain.length < 2 || plain.length > 32) return false
  if (/[。，！？；：]/.test(plain)) return false
  if (/^\d+$/.test(plain)) return false // 纯数字（序号"1"）
  if (/^https?:\/\//.test(plain)) return false // URL
  if (/^\[\d+\]/.test(plain)) return false // 参考文献 [1]
  if (/^[\s（(【\[「『"'）)】\]」』·\-—|:：/]+$/.test(plain)) return false // 纯符号/分隔符
  if (plain.includes('|')) return false // 含 | 分隔（作者署名）
  if (/撰文|图片来源|图源|来源：|整理|编辑：/.test(plain)) return false // 署名/图注
  return true
}

// 保留内联标签（加粗/斜体/高亮/链接），去其余标签
function stripTagsKeepInline(html: string): string {
  return html
    .replace(/<(strong|b)[^>]*>/g, '<b>')
    .replace(/<\/(strong|b)>/g, '</b>')
    .replace(/<(em|i)[^>]*>/g, '<i>')
    .replace(/<\/(em|i)>/g, '</i>')
    .replace(/<(mark|span[^>]*background[^>]*)>[^>]*>/g, '<mark>')
    .replace(/<\/(mark|span)>/g, '</mark>')
    .replace(/<a[^>]*href="([^"]+)"[^>]*>/g, '<a href="$1">')
    .replace(/<\/a>/g, '</a>')
    .replace(/<[^>]*>/g, '')
    .replace(/&nbsp;/g, ' ')
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/\n{3,}/g, '\n\n')
    .trim()
}

// 微信图片防盗链转存到本地（SSRF 修复：域名白名单 + DNS 私网拦截）
async function downloadWechatImage(url: string): Promise<string | null> {
  try {
    const { buffer } = await safeFetch(url, {
      allowedHosts: new Set(['mmbiz.qpic.cn', 'mmbiz.qlogo.cn']),
      maxBytes: 10 * 1024 * 1024,
      timeoutMs: 15000,
      headers: { Referer: 'https://mp.weixin.qq.com/', 'User-Agent': 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7)' },
    })
    if (buffer.length < 100) return null
    const ext = url.toLowerCase().includes('.gif') ? 'gif' : 'jpg'
    const filename = `wechat-${Date.now()}-${Math.random().toString(36).slice(2, 8)}.${ext}`
    const dir = path.join(process.cwd(), 'public', 'uploads', 'news')
    await fs.mkdir(dir, { recursive: true })
    await fs.writeFile(path.join(dir, filename), buffer)
    return `/uploads/news/${filename}`
  } catch {
    return null
  }
}

// 解析正文 HTML → 块（表格/引用/标题/图片/段落）
function parseBodyToBlocks(html: string): { blocks: ContentBlock[]; imgUrls: string[] } {
  const placeholder: ContentBlock[] = []
  const imgUrls: string[] = []

  let working = html

  // 1. 表格 → table 块
  working = working.replace(/<table[^>]*>[\s\S]*?<\/table>/g, (full) => {
    const headers: string[] = []
    const rows: string[][] = []
    const ths = full.match(/<th[^>]*>([\s\S]*?)<\/th>/g)
    if (ths) ths.forEach((t) => headers.push(stripTags(t)))
    const trs = full.match(/<tr[^>]*>[\s\S]*?<\/tr>/g)
    if (trs) trs.forEach((tr) => {
      const tds = tr.match(/<td[^>]*>([\s\S]*?)<\/td>/g)
      if (tds) rows.push(tds.map((t) => stripTags(t)))
    })
    const idx = placeholder.length
    placeholder.push({ type: 'table', headers, rows })
    return `[[BLOCK${idx}]]`
  })

  // 2. 引用块 → quote
  working = working.replace(/<blockquote[^>]*>[\s\S]*?<\/blockquote>/g, (full) => {
    const idx = placeholder.length
    placeholder.push({ type: 'quote', html: stripTagsKeepInline(full.replace(/^<blockquote[^>]*>|<\/blockquote>$/g, '')) })
    return `[[BLOCK${idx}]]`
  })

  // 3. 图片 → image 块（URL 稍后转存）
  working = working.replace(/<img[^>]*?(?:data-src|src)="([^"]+)"/g, (_f, src: string) => {
    const u = src.replace(/&amp;/g, '&')
    const idx = placeholder.length
    if (u.includes('mmbiz') || u.startsWith('http')) {
      placeholder.push({ type: 'image', url: u, caption: '', layout: 'full' })
      imgUrls.push(u)
    } else {
      placeholder.push({ type: 'divider' }) // 非 http 图（如 data:）忽略
    }
    return `[[BLOCK${idx}]]`
  })

  // 4. 剩余文本：标题标签 + 段落（保留内联）
  const blocks: ContentBlock[] = []
  const parts = working.split(/\[\[BLOCK(\d+)\]\]/)
  for (let i = 0; i < parts.length; i++) {
    const part = parts[i]
    if (i % 2 === 0) {
      // 文本段
      if (!part.trim()) continue
      // 提取标题标签（h1-h6）
      const withH = part.replace(/<h[1-6][^>]*>([\s\S]*?)<\/h[1-6]>/g, (_f, t: string) => {
        const text = stripTags(t)
        if (text) blocks.push({ type: 'h2', text })
        return '\n'
      })
      // 剩余文本按块级标签分割成段落（保留内联加粗/高亮）
      const text = stripTagsKeepInline(
        withH
          .replace(/<(p|section|div|br|li|ul|ol|figure)[^>]*>/g, '\n')
      )
      const paras = text.split('\n').map((s) => s.trim()).filter((s) => s.length > 0)
      for (const p of paras) {
        // 短文本且无标点 → 标题（启发式，过滤纯数字/符号/署名）
        if (isHeading(p)) {
          blocks.push({ type: 'h3', text: stripTags(p) })
        } else {
          blocks.push({ type: 'paragraph', html: p })
        }
      }
    } else {
      // 结构化块占位符
      const idx = Number(part)
      blocks.push(placeholder[idx])
    }
  }

  return { blocks, imgUrls }
}

export const POST = withRouteHandler({
  auth: { mode: 'admin' },
  handler: async ({ req }) => {
    const { url } = await req.json().catch(() => ({ url: '' }))
    // SSRF 修复：严格 hostname 白名单（严禁 includes 子串匹配）
    let hostname = ''
    try {
      hostname = new URL(url).hostname.toLowerCase()
    } catch {
      hostname = ''
    }
    if (hostname !== 'mp.weixin.qq.com') {
      return NextResponse.json({ error: '请输入有效的微信公众号文章链接' }, { status: 400 })
    }

    try {
      const { buffer: htmlBuf } = await safeFetch(url, {
        allowedHosts: new Set(['mp.weixin.qq.com']),
        maxBytes: 5 * 1024 * 1024,
        timeoutMs: 20000,
        headers: { 'User-Agent': 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120 Safari/537.36' },
      })
      const html = htmlBuf.toString('utf8')

      const titleMatch = html.match(/<h1[^>]*class="[^"]*rich_media_title[^"]*"[^>]*>([\s\S]*?)<\/h1>/) || html.match(/<meta[^>]*property="og:title"[^>]*content="([^"]+)"/)
      const title = titleMatch ? stripTags(titleMatch[1] || '') : ''

      const coverMatch = html.match(/<meta[^>]*property="og:image"[^>]*content="([^"]+)"/) || html.match(/msg_cdn_url\s*=\s*['"]([^'"]+)['"]/)
      const coverRaw = coverMatch ? coverMatch[1] : ''

      const summaryMatch = html.match(/<meta[^>]*name="description"[^>]*content="([^"]+)"/)
      const summary = summaryMatch ? decodeEntities(summaryMatch[1]) : ''

      const bodyMatch = html.match(/<div[^>]*id="js_content"[^>]*>([\s\S]*?)<\/div>\s*<\/div>\s*<script/)
        || html.match(/<div[^>]*class="rich_media_content[^"]*"[^>]*>([\s\S]*?)<\/div>/)
      const bodyHtml = bodyMatch ? bodyMatch[1] : html

      const cleaned = bodyHtml.replace(/<script[\s\S]*?<\/script>/g, '').replace(/<style[\s\S]*?<\/style>/g, '')

      // 解析为块（表格/引用/标题/图片/段落）
      const { blocks, imgUrls } = parseBodyToBlocks(cleaned)

      // 图片转存（替换 image 块的 url）
      const localMap: Record<string, string> = {}
      for (const u of imgUrls.slice(0, 30)) {
        const local = await downloadWechatImage(u)
        localMap[u] = local || u
      }
      const finalBlocks = blocks.map((b) => (b.type === 'image' ? { ...b, url: localMap[b.url] || b.url } : b))

      // 封面转存
      let coverImageUrl = ''
      if (coverRaw && coverRaw.startsWith('http')) {
        coverImageUrl = (await downloadWechatImage(coverRaw)) || ''
      }

      return NextResponse.json({
        title,
        coverImageUrl,
        summary,
        blocks: finalBlocks,
        imageCount: imgUrls.length,
        note: imgUrls.length > 0 && Object.values(localMap).some((u) => !u.startsWith('/uploads/')) ? '部分图片转存失败，请检查' : undefined,
      })
    } catch (err) {
      return NextResponse.json({ error: '操作失败，请稍后重试' }, { status: 500 })
    }
  }
})
