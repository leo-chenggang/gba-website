// 服务端简繁转换（opencc-js cn→tw），用于内容级简繁双轨
import type { ContentBlock } from '@/lib/contentBlocks'

let converter: ((text: string) => string) | null = null

async function getConverter(): Promise<(text: string) => string> {
  if (converter) return converter
  const OpenCC = await import('opencc-js')
  converter = OpenCC.Converter({ from: 'cn', to: 'tw' })
  return converter
}

// 港澳医疗习惯术语词表（opencc 转 tw 后，再替换为港澳习惯用词）
// 台湾 vs 港澳差异：維生素→維他命、阿司匹靈→阿士匹靈 等
const HK_MEDICAL_TERMS: [RegExp, string][] = [
  [/維生素/g, '維他命'],
  [/维他命/g, '維他命'],
  [/阿司匹靈/g, '阿士匹靈'],
  [/阿司匹林/g, '阿士匹靈'],
  [/對乙酰氨基酚/g, '醋氨酚'],
  [/对乙酰氨基酚/g, '醋氨酚'],
  [/撲熱息痛/g, '撲熱息痛'],
  [/心口貼/g, '心口貼'],
  [/膳食補充劑/g, '膳食補充劑'],
  [/互聯網醫院/g, '互聯網醫院'],
  [/非處方藥/g, '非處方藥'],
  [/隨訪/g, '隨訪'],
  [/複診/g, '複診'],
]

function applyHkTerms(text: string): string {
  let out = text
  for (const [re, replacement] of HK_MEDICAL_TERMS) {
    out = out.replace(re, replacement)
  }
  return out
}

export async function convertTc(text: string): Promise<string> {
  if (!text) return text
  const c = await getConverter()
  try {
    return applyHkTerms(c(text))
  } catch {
    return text
  }
}

// 转换内容块（递归处理所有文本字段）
export async function convertBlocksTc(blocks: ContentBlock[]): Promise<ContentBlock[]> {
  const out: ContentBlock[] = []
  for (const b of blocks) {
    switch (b.type) {
      case 'h2':
      case 'h3':
        out.push({ ...b, text: await convertTc(b.text) })
        break
      case 'paragraph':
        out.push({ ...b, html: await convertTc(b.html) })
        break
      case 'image':
        out.push({ ...b, caption: b.caption ? await convertTc(b.caption) : b.caption, source: b.source ? await convertTc(b.source) : b.source })
        break
      case 'gallery':
        out.push({ ...b, images: await Promise.all(b.images.map(async (im) => ({ ...im, caption: im.caption ? await convertTc(im.caption) : im.caption }))) })
        break
      case 'callout':
        out.push({ ...b, title: b.title ? await convertTc(b.title) : b.title, html: await convertTc(b.html) })
        break
      case 'quote':
        out.push({
          ...b,
          html: await convertTc(b.html),
          author: b.author ? await convertTc(b.author) : b.author,
          role: b.role ? await convertTc(b.role) : b.role,
          org: b.org ? await convertTc(b.org) : b.org,
        })
        break
      case 'table':
        out.push({
          ...b,
          headers: await Promise.all(b.headers.map((h) => convertTc(h))),
          rows: await Promise.all(b.rows.map(async (r) => Promise.all(r.map((c) => convertTc(c))))),
        })
        break
      case 'timeline':
        out.push({
          ...b,
          items: await Promise.all(b.items.map(async (it) => ({ ...it, title: await convertTc(it.title), text: await convertTc(it.text), time: it.time ? await convertTc(it.time) : it.time }))),
        })
        break
      case 'faq':
        out.push({
          ...b,
          items: await Promise.all(b.items.map(async (it) => ({ q: await convertTc(it.q), a: await convertTc(it.a) }))),
        })
        break
      case 'video':
        out.push({ ...b, title: b.title ? await convertTc(b.title) : b.title })
        break
      case 'package':
        out.push({ ...b, caption: b.caption ? await convertTc(b.caption) : b.caption })
        break
      case 'references':
        out.push({
          ...b,
          items: await Promise.all(b.items.map(async (it) => ({ ...it, label: await convertTc(it.label) }))),
        })
        break
      default:
        out.push(b)
    }
  }
  return out
}
