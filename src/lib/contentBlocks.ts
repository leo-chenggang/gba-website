// 块级内容架构：12 类医疗内容块类型定义与工具
// 对齐设计文档 04 §2.3

export type CalloutTone = 'info' | 'warning' | 'danger'

export type ContentBlock = (
  | { type: 'h2'; text: string; id?: string }
  | { type: 'h3'; text: string }
  | { type: 'paragraph'; html: string }
  | { type: 'image'; url: string; caption?: string; source?: string; layout?: 'full' | 'center' | 'half' }
  | { type: 'gallery'; images: { url: string; caption?: string }[] }
  | { type: 'callout'; tone: CalloutTone; title?: string; html: string }
  | { type: 'quote'; html: string; author?: string; role?: string; org?: string; avatarUrl?: string }
  | { type: 'table'; headers: string[]; rows: string[][] }
  | { type: 'timeline'; items: { title: string; text: string; time?: string }[] }
  | { type: 'faq'; items: { q: string; a: string }[] }
  | { type: 'video'; url: string; coverUrl?: string; title?: string }
  | { type: 'package'; targetType: 'PACKAGE' | 'PRODUCT'; targetId: number; caption?: string }
  | { type: 'references'; items: { label: string; url?: string }[] }
  | { type: 'divider' }
) & { reviewComment?: string }

export function parseBlocks(json?: string | null): ContentBlock[] {
  if (!json) return []
  try {
    const arr = JSON.parse(json)
    return Array.isArray(arr) ? arr : []
  } catch {
    return []
  }
}

// 提取所有标题（用于 TOC 大纲）
export function extractToc(blocks: ContentBlock[]): { id: string; text: string; level: 2 | 3 }[] {
  const toc: { id: string; text: string; level: 2 | 3 }[] = []
  blocks.forEach((b, i) => {
    if (b.type === 'h2') {
      toc.push({ id: `h-${i}`, text: b.text, level: 2 })
    } else if (b.type === 'h3') {
      toc.push({ id: `h-${i}`, text: b.text, level: 3 })
    }
  })
  return toc
}

// 估算阅读时长（分钟）：中文按 400 字/分钟
export function estimateReadingMinutes(blocks: ContentBlock[]): number {
  let chars = 0
  blocks.forEach((b) => {
    if (b.type === 'paragraph' || b.type === 'callout' || b.type === 'quote') {
      chars += stripHtml(b.html).length
    } else if (b.type === 'h2' || b.type === 'h3') {
      chars += b.text.length
    } else if (b.type === 'table') {
      chars += b.headers.join('').length + b.rows.flat().join('').length
    } else if (b.type === 'faq') {
      chars += b.items.reduce((s, x) => s + x.q.length + x.a.length, 0)
    } else if (b.type === 'timeline') {
      chars += b.items.reduce((s, x) => s + x.title.length + x.text.length, 0)
    } else if (b.type === 'references') {
      chars += b.items.reduce((s, x) => s + x.label.length, 0)
    }
  })
  return Math.max(1, Math.ceil(chars / 400))
}

export function stripHtml(html: string): string {
  return html.replace(/<[^>]*>/g, '').replace(/&nbsp;/g, ' ').trim()
}
