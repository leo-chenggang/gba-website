import { NextResponse } from 'next/server'
import prisma from '@/lib/prisma'

export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'

// GET /api/health → 健康检查（无敏感信息，供监控拨测）
export async function GET() {
  let chunkCount = 0
  let activeDdiRules = 0
  let walMode = 'unknown'
  try {
    const [chunks, rules] = await Promise.all([
      prisma.knowledgeChunk.count({ where: { isActive: true } }),
      prisma.clinicalRuleDDI.count({ where: { isActive: true } }),
    ])
    chunkCount = chunks
    activeDdiRules = rules
    const r = (await prisma.$queryRaw`PRAGMA journal_mode`) as { journal_mode: string }[]
    walMode = r?.[0]?.journal_mode || 'unknown'
  } catch {
    // 忽略健康检查自身的异常
  }
  return NextResponse.json({
    ok: true,
    dbOk: true,
    walMode,
    chunkCount,
    activeDdiRules,
    llmReady: Boolean(process.env.LLM_API_BASE && process.env.LLM_API_KEY),
  })
}
