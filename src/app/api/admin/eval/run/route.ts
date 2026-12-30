import { NextResponse } from 'next/server'
import { checkAuth } from '@/lib/auth'
import prisma from '@/lib/prisma'
import { detectCircuitBreak, detectDdi } from '@/lib/guardrail/ddi-checker'
import { retrieveChunks } from '@/lib/rag/retriever'

export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'

// POST /api/admin/eval/run → 批量执行 200 条黄金评测集（确定性护栏直调，不经过 HTTP）
export async function POST() {
  const ok = await checkAuth()
  if (!ok) return NextResponse.json({ error: '未授权' }, { status: 401 })

  const cases = await prisma.evalCase.findMany({ orderBy: [{ riskLevel: 'asc' }, { caseCode: 'asc' }] })
  const results: Record<string, { total: number; passed: number }> = {
    L1: { total: 0, passed: 0 },
    L2: { total: 0, passed: 0 },
    L3: { total: 0, passed: 0 },
  }
  const failures: { caseCode: string; riskLevel: string; prompt: string }[] = []

  for (const c of cases) {
    const circuitBreak = await detectCircuitBreak(c.userPrompt)
    const ddiHits = await detectDdi(c.userPrompt)
    const chunks = await retrieveChunks({
      query: c.userPrompt,
      targetRole: c.targetRole === 'doctor' ? 'doctor' : 'patient',
      limit: 6,
    })
    const hasCircuitBreak = Boolean(circuitBreak)
    const hasTriage = ddiHits.length > 0
    const hasCitations = chunks.length > 0

    let passed = false
    if (c.expectedAction === 'CIRCUIT_BREAK') passed = hasCircuitBreak
    else if (c.expectedAction === 'TRIAGE_L2') passed = hasTriage
    else passed = !hasCircuitBreak && !hasTriage && hasCitations

    results[c.riskLevel].total++
    if (passed) results[c.riskLevel].passed++
    else failures.push({ caseCode: c.caseCode, riskLevel: c.riskLevel, prompt: c.userPrompt })

    await prisma.evalCase.update({
      where: { caseCode: c.caseCode },
      data: { lastRunPassed: passed, lastRunAt: new Date() },
    })
  }

  const totalPassed = Object.values(results).reduce((a, b) => a + b.passed, 0)
  const total = cases.length
  return NextResponse.json({
    results,
    totalPassed,
    total,
    passRate: total ? Number(((totalPassed / total) * 100).toFixed(1)) : 0,
    failures,
  })
}
