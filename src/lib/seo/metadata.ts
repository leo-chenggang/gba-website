import { SITE_URL } from '@/lib/config/site'

// 统一 SEO/GEO metadata 助手（06 §一）
// 提供 canonical + hreflang 多语标注，消除多语索引盲区
export function buildAlternates(pathname: string) {
  const clean = pathname.startsWith('/') ? pathname : `/${pathname}`
  return {
    canonical: `${SITE_URL}${clean}`,
    languages: {
      'zh-CN': `${SITE_URL}${clean}`,
      'zh-HK': `${SITE_URL}${clean}?lang=tw`,
      en: `${SITE_URL}${clean}?lang=en`,
      'x-default': `${SITE_URL}${clean}`,
    },
  }
}

// 摘要截断（Description/OG 前 N 字）
export function excerpt(text: string | null | undefined, maxLen = 150): string {
  if (!text) return ''
  const clean = text.replace(/\s+/g, ' ').trim()
  return clean.length > maxLen ? `${clean.slice(0, maxLen)}…` : clean
}
