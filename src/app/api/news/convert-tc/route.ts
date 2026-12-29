import { NextRequest, NextResponse } from 'next/server'
import { convertTc, convertBlocksTc } from '@/lib/convertTc'
import { parseBlocks } from '@/lib/contentBlocks'

export const dynamic = 'force-dynamic'
export const runtime = 'nodejs'

// 一键简繁转换：接收简体内容，返回繁体版
export async function POST(req: NextRequest) {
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
    return NextResponse.json({ error: String(err) }, { status: 500 })
  }
}
