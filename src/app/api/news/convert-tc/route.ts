import { NextRequest, NextResponse } from 'next/server'
import { convertTc, convertBlocksTc } from '@/lib/convertTc'
import { parseBlocks } from '@/lib/contentBlocks'
import { withRouteHandler } from '@/lib/api-handler'

export const dynamic = 'force-dynamic'
export const runtime = 'nodejs'

// 一键简繁转换：接收简体内容，返回繁体版
export const POST = withRouteHandler({
  auth: { mode: 'admin' },
  handler: async ({ req }) => {
    const body = await req.json().catch(() => ({}))
    const { title, subtitle, summary, contentJson } = body

    try {
      const [titleTc, subtitleTc, summaryTc] = await Promise.all([
        title ? convertTc(title) : '',
        subtitle ? convertTc(subtitle) : '',
        summary ? convertTc(summary) : '',
      ])
      const blocksTc = await convertBlocksTc(parseBlocks(contentJson))

      return NextResponse.json({
        titleTc,
        subtitleTc,
        summaryTc,
        contentJsonTc: JSON.stringify(blocksTc),
      })
    } catch (err) {
      return NextResponse.json({ error: '服务器内部错误，请稍后重试' }, { status: 500 })
    }
  }
})
