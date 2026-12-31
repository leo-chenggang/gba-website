import { unstable_cache, revalidateTag } from 'next/cache'
import prisma from '@/lib/prisma'
import { SITE_CONTENT_DEFAULTS, type SiteContentKey } from './defaults'

// ════════════════════════════════════════════════════════════════
// P2_07 CMS 服务端读取层：unstable_cache + revalidateTag + DB 故障零宕机兜底
// ════════════════════════════════════════════════════════════════

const fetchAllPublishedMap = unstable_cache(
  async (): Promise<Partial<Record<SiteContentKey, string>>> => {
    try {
      const rows = await prisma.siteContentBlock.findMany({
        where: {
          status: { in: ['PUBLISHED', 'MODIFIED'] },
          publishedValue: { not: null },
        },
        select: { key: true, publishedValue: true },
      })
      const map: Partial<Record<SiteContentKey, string>> = {}
      for (const r of rows) {
        if (r.key in SITE_CONTENT_DEFAULTS && r.publishedValue !== null) {
          map[r.key as SiteContentKey] = r.publishedValue
        }
      }
      return map
    } catch (err) {
      // 零宕机兜底：DB 异常仅记日志，返回空对象 → 自动落入 defaults.ts
      console.error('[site-content] DB fallback triggered:', err)
      return {}
    }
  },
  ['site-content-published-map'],
  { tags: ['site-content'], revalidate: 300 }
)

export async function getSiteContent<K extends SiteContentKey>(
  keys: readonly K[]
): Promise<Record<K, string>> {
  const dbMap = await fetchAllPublishedMap()
  const result = {} as Record<K, string>
  for (const k of keys) {
    result[k] = dbMap[k] ?? SITE_CONTENT_DEFAULTS[k].value
  }
  return result
}

export { revalidateTag }
