import { z } from 'zod'
import { withRouteHandler } from '@/lib/api-handler'
import { getSiteContent } from '@/lib/content/server'
import { SITE_CONTENT_DEFAULTS } from '@/lib/content/defaults'

const PublicQuerySchema = z
  .object({
    keys: z.string().min(1).max(2000),
  })
  .strict()

export const GET = withRouteHandler({
  auth: { mode: 'public' },
  querySchema: PublicQuerySchema,
  handler: async ({ query }) => {
    const requested = query.keys
      .split(',')
      .map((k) => k.trim())
      .filter(Boolean)

    // 仅返回已注册 Key（过滤未注册/恶意 key）
    const valid = requested.filter((k) => k in SITE_CONTENT_DEFAULTS)
    const map = await getSiteContent(valid as Array<keyof typeof SITE_CONTENT_DEFAULTS>)

    const res = new Response(JSON.stringify({ ok: true, data: map }), {
      headers: {
        'Content-Type': 'application/json',
        'Cache-Control': 's-maxage=60, stale-while-revalidate=300',
      },
    })
    return res
  },
})
