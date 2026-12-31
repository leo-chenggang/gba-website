import { NextResponse } from 'next/server'
import { withRouteHandler } from '@/lib/api-handler'
import { publishScheduledArticles } from '@/lib/publishScheduled'

export const dynamic = 'force-dynamic'
export const runtime = 'nodejs'

// 独立 cron 端点：服务器 crontab 定期调用，触发到点发布（admin 鉴权保护）
export const GET = withRouteHandler({
  auth: { mode: 'admin' },
  handler: async () => {
    const count = await publishScheduledArticles()
    return NextResponse.json({ success: true, published: count, time: new Date().toISOString() })
  }
})
