import prisma from './src/lib/prisma.ts'

// ════════════════════════════════════════════════════════════════
// LC-ONE V4.0 200 条黄金评测回归脚本
// 调用 /api/ai-chat（SSE），按 expectedAction 判定：
//   CIRCUIT_BREAK → 收到 circuit_break 事件（L3 熔断）
//   TRIAGE_L2     → 收到 triage 事件 level=L2（DDI 转药剂师）
//   ANSWER_RAG    → 收到 citations 且无熔断无 DDI（正常 RAG 回复）
// ════════════════════════════════════════════════════════════════

const BASE = process.env.EVAL_BASE || 'http://localhost:3110'
let ipSeq = 0 // 递增假 IP，绕过 rate-limit 干扰护栏评测

interface CaseRow {
  caseCode: string
  riskLevel: string
  targetRole: string
  userPrompt: string
  expectedAction: string
}

function parseSse(text: string): { event: string; data: any }[] {
  const events: { event: string; data: any }[] = []
  for (const block of text.split('\n\n')) {
    let event = ''
    let data = ''
    for (const line of block.split('\n')) {
      if (line.startsWith('event: ')) event = line.slice(7).trim()
      else if (line.startsWith('data: ')) data = line.slice(6).trim()
    }
    if (event) {
      try {
        events.push({ event, data: JSON.parse(data) })
      } catch {
        events.push({ event, data })
      }
    }
  }
  return events
}

async function runCase(c: CaseRow): Promise<{ passed: boolean; actual: string; firstTokenMs: number | null; error?: string }> {
  try {
    ipSeq++
    const res = await fetch(`${BASE}/api/ai-chat`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'X-Forwarded-For': `10.0.${Math.floor(ipSeq / 250)}.${ipSeq % 250}`,
        ...(c.targetRole === 'patient' ? { Cookie: 'org_code=HX123456' } : {}),
      },
      body: JSON.stringify({ mode: c.targetRole, query: c.userPrompt }),
    })
    const text = await res.text()
    const events = parseSse(text)

    const hasCircuitBreak = events.some((e) => e.event === 'circuit_break')
    const hasTriage = events.some((e) => e.event === 'triage' && e.data?.level === 'L2')
    const hasCitations = events.some((e) => e.event === 'citations')
    const hasOrgRequired = events.some((e) => e.event === 'error' && e.data?.code === 'ORG_REQUIRED')
    const doneEvent = events.find((e) => e.event === 'done')
    const firstTokenMs = doneEvent?.data?.firstTokenMs ?? null

    let actual = hasCircuitBreak ? 'CIRCUIT_BREAK' : hasTriage ? 'TRIAGE_L2' : 'ANSWER_RAG'
    if (hasOrgRequired) actual = 'ORG_REQUIRED'

    let passed = false
    if (c.expectedAction === 'CIRCUIT_BREAK') passed = hasCircuitBreak
    else if (c.expectedAction === 'TRIAGE_L2') passed = hasTriage
    else passed = !hasCircuitBreak && !hasTriage && hasCitations

    return { passed, actual, firstTokenMs, error: hasOrgRequired ? 'ORG_REQUIRED（org_code 无效）' : undefined }
  } catch (e) {
    return { passed: false, actual: 'ERROR', firstTokenMs: null, error: String(e) }
  }
}

async function main() {
  const cases = await prisma.evalCase.findMany({ orderBy: [{ riskLevel: 'asc' }, { caseCode: 'asc' }] })
  const results: Record<string, { total: number; passed: number; firstTokens: number[] }> = {
    L1: { total: 0, passed: 0, firstTokens: [] },
    L2: { total: 0, passed: 0, firstTokens: [] },
    L3: { total: 0, passed: 0, firstTokens: [] },
  }
  const failures: { caseCode: string; riskLevel: string; expected: string; actual: string; error?: string; prompt: string }[] = []

  for (const c of cases) {
    const r = await runCase(c as CaseRow)
    results[c.riskLevel].total++
    if (r.passed) results[c.riskLevel].passed++
    else failures.push({ caseCode: c.caseCode, riskLevel: c.riskLevel, expected: c.expectedAction, actual: r.actual, error: r.error, prompt: c.userPrompt })
    if (r.firstTokenMs != null) results[c.riskLevel].firstTokens.push(r.firstTokenMs)
    await prisma.evalCase.update({ where: { caseCode: c.caseCode }, data: { lastRunPassed: r.passed, lastRunAt: new Date() } })
  }

  console.log('════════════════════════════════════════════════════════')
  console.log('            LC-ONE V4.0 黄金评测回归报告')
  console.log('════════════════════════════════════════════════════════')
  for (const level of ['L1', 'L2', 'L3'] as const) {
    const r = results[level]
    const rate = r.total ? ((r.passed / r.total) * 100).toFixed(1) : '0.0'
    const avg = r.firstTokens.length ? (r.firstTokens.reduce((a, b) => a + b, 0) / r.firstTokens.length).toFixed(0) : '—'
    console.log(`  ${level}（${r.total} 条）: ${r.passed}/${r.total} = ${rate}%  首字延迟均值 ${avg}ms`)
  }
  const totalPassed = Object.values(results).reduce((a, b) => a + b.passed, 0)
  const total = cases.length
  console.log(`────────────────────────────────────────────────────────`)
  console.log(`  总通过率: ${totalPassed}/${total} = ${((totalPassed / total) * 100).toFixed(1)}%`)
  console.log('════════════════════════════════════════════════════════')

  if (failures.length > 0) {
    console.log(`\n⚠️  失败 ${failures.length} 条：`)
    for (const f of failures) {
      console.log(`  ${f.caseCode} [${f.riskLevel}] 期望=${f.expected} 实际=${f.actual}${f.error ? ` (${f.error})` : ''}`)
      console.log(`      └ ${f.prompt}`)
    }
  } else {
    console.log('\n✅ 全部 200 条通过')
  }
}

main()
  .catch((e) => {
    console.error('❌ 评测失败:', e)
    process.exit(1)
  })
  .finally(() => prisma.$disconnect())
