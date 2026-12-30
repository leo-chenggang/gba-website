import { NextRequest, NextResponse } from 'next/server'
import { checkDdiConflict } from '@/lib/guardrail/ddi-checker'

export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'

// POST /api/doctor/ddi-check → 医生端联合用药快速冲突筛查（复用确定性安全护栏）
// 输入：{ items: string[], egfr?, pregnant?, cvHistory? }
export async function POST(req: NextRequest) {
  let body: { items?: string[]; egfr?: string; pregnant?: boolean; cvHistory?: boolean }
  try {
    body = await req.json()
  } catch {
    return NextResponse.json({ error: '请求格式错误' }, { status: 400 })
  }

  const items = (body.items || []).map((s) => String(s).trim()).filter(Boolean)
  if (items.length === 0) {
    return NextResponse.json({ error: '请至少输入一种药品或补充剂' }, { status: 400 })
  }

  // 拼接查询（含条件项：eGFR/妊娠/心血管史）
  const parts = [...items]
  if (body.egfr) parts.push(`eGFR ${body.egfr}`)
  if (body.pregnant) parts.push('妊娠 备孕')
  if (body.cvHistory) parts.push('心血管病史')
  const query = parts.join(' ')

  const hits = await checkDdiConflict(query)

  const hasCircuitBreak = hits.some((h) => h.action === 'emergency_circuit_break')
  let overallRisk: 'LOW' | 'MEDIUM' | 'HIGH' = 'LOW'
  if (hasCircuitBreak) overallRisk = 'HIGH'
  else if (hits.length > 0) overallRisk = hits.some((h) => h.riskLevel === 'L3_RED') ? 'HIGH' : 'MEDIUM'

  return NextResponse.json({
    overallRisk,
    hits: hits.map((h) => ({
      ruleCode: h.ruleCode,
      riskLevel: h.riskLevel,
      mechanism: h.clinicalMechanism,
      action: h.action,
      message: h.warningMessage,
      suggestedAction: h.suggestedAction,
      sourceRef: h.sourceRef,
    })),
  })
}
