import { NextRequest, NextResponse } from 'next/server'
import { withRouteHandler } from '@/lib/api-handler'
import prisma from '@/lib/prisma'
import { z } from 'zod'

// 07 §四：统一匿名行为事件管道（个性化推荐与转化漏斗底座）
// 铁律：枚举白名单 + 限流 + PII 剥离（手机号/邮箱正则替换）

const EVENT_TYPES = [
  'PAGE_VIEW', 'SKU_VIEW', 'SKU_CLICK', 'SEARCH', 'AI_OPEN', 'AI_ASK',
  'AI_CITATION_CLICK', 'INQUIRY_START', 'INQUIRY_SUBMIT', 'ORG_BIND', 'DOCTOR_DDI_CHECK',
] as const

const bodySchema = z.object({
  sessionId: z.string().min(8).max(64),
  eventType: z.enum(EVENT_TYPES),
  orgCode: z.string().max(32).optional(),
  entityType: z.string().max(32).optional(),
  entityId: z.string().max(64).optional(),
  metadataJson: z.string().max(2000).optional(),
})

// PII 剥离正则（手机号 11 位 / 邮箱）
const PII_PATTERNS = [
  /\b1[3-9]\d{9}\b/g,
  /[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}/g,
]

// 简单内存限流（120/min/IP）
const buckets = new Map<string, { count: number; resetAt: number }>()

function checkRateLimit(ip: string): boolean {
  const now = Date.now()
  const b = buckets.get(ip)
  if (!b || b.resetAt < now) {
    buckets.set(ip, { count: 1, resetAt: now + 60_000 })
    return true
  }
  b.count++
  if (b.count > 120) return false
  return true
}

export const POST = withRouteHandler({
  auth: { mode: 'public' },
  bodySchema,
  handler: async ({ req, body }) => {
    const ip = req.headers.get('x-real-ip') || req.headers.get('x-forwarded-for')?.split(',')[0]?.trim() || 'unknown'
    if (!checkRateLimit(ip)) {
      return NextResponse.json({ error: '请求过于频繁' }, { status: 429 })
    }

    // 剥离 PII（手机号/邮箱 → [REDACTED]）
    let metadata = body.metadataJson ?? ''
    for (const p of PII_PATTERNS) {
      metadata = metadata.replace(p, '[REDACTED]')
    }

    await prisma.behaviorEvent.create({
      data: {
        sessionId: body.sessionId,
        eventType: body.eventType,
        orgCode: body.orgCode ?? null,
        entityType: body.entityType ?? null,
        entityId: body.entityId ?? null,
        metadataJson: metadata || null,
      },
    })

    return NextResponse.json({ ok: true }, { status: 202 })
  },
})
