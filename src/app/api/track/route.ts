import { NextRequest, NextResponse } from 'next/server'
import { createHash } from 'crypto'
import prisma from '@/lib/prisma'
import { lookupIp } from '@/lib/geoip'

// 机器人/AI 爬虫识别（对齐 Plausible 的 bot filtering）
const BOT_PATTERN = /bot|crawler|spider|slurp|GPTBot|ClaudeBot|PerplexityBot|anthropic-ai|ChatGPT-User|googlebot|bingbot|facebookexternalhit|curl|wget|python-requests/i

// POST 记录访问（beacon，fire-and-forget）
export async function POST(req: NextRequest) {
  try {
    const body = await req.json().catch(() => ({}))
    const page = (body.page || '/').slice(0, 255)

    // 解析真实 IP（x-forwarded-for 优先）
    const xff = req.headers.get('x-forwarded-for')
    const ip = xff ? xff.split(',')[0].trim() : (req.headers.get('x-real-ip') || 'unknown')

    // 隐私友好：IP 匿名化（sha256 哈希，不存明文 IP）
    const ipHash = createHash('sha256').update(ip).digest('hex').slice(0, 16)

    // 机器人识别
    const ua = req.headers.get('user-agent') || ''
    const isBot = BOT_PATTERN.test(ua)

    // 离线解析 IP 地理位置（DB-IP，服务器端，隐私友好）
    const geo = await lookupIp(ip)

    await prisma.visitorLog.create({
      data: {
        ip: ipHash,
        ipHash,
        country: geo.country || null,
        region: geo.region || null,
        city: geo.city || null,
        page,
        userAgent: ua.slice(0, 255),
        referrer: req.headers.get('referer')?.slice(0, 500) || null,
        isBot,
      },
    })

    return NextResponse.json({ ok: true }, { status: 201 })
  } catch {
    // 追踪失败不影响页面加载
    return NextResponse.json({ ok: true }, { status: 201 })
  }
}
