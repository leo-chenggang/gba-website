import { NextResponse } from 'next/server'
import { publishScheduledArticles } from '@/lib/publishScheduled'

export const dynamic = 'force-dynamic'
export const runtime = 'nodejs'

// 独立 cron 端点：服务器 crontab 定期调用，触发到点发布
export async function GET() {
  const count = await publishScheduledArticles()
  return NextResponse.json({ success: true, published: count, time: new Date().toISOString() })
}
