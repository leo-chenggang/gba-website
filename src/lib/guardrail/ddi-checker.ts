import prisma from '@/lib/prisma'

// ════════════════════════════════════════════════════════════════
// LC-ONE V4.0 确定性安全护栏 —— DDI 检测器
// 职责：危急熔断（0ms 直推 120/999）+ 高危意图问卷触发 + DDI 转药剂师 + 捆绑包冲突校验
// 全部在确定性代码层执行，不依赖 LLM 自觉遵守
// ════════════════════════════════════════════════════════════════

export interface CircuitBreak {
  level: 'L3'
  ruleCode: string
  emergencyPhones: string[]
  message: string
}

export interface QuizTrigger {
  tags: string[]
  reason: string
}

export interface DdiHit {
  ruleCode: string
  riskLevel: string
  ruleType: string
  mechanism: string
  action: string
  warningMessage: string
  suggestedAction?: string
  sourceRef?: string
}

export interface BundleCheckResult {
  conflictRules: DdiHit[]
  requireOverride: boolean // 命中 block_bundle 需管理员 override
}

// 拆分竖线分隔关键词
function splitKeywords(s: string | null): string[] {
  return (s || '').split('|').map((k) => k.trim()).filter(Boolean)
}

function toHit(rule: {
  ruleCode: string
  riskLevel: string
  ruleType: string
  clinicalMechanism: string
  action: string
  warningMessage: string
  suggestedAction: string | null
  sourceRef: string | null
}): DdiHit {
  return {
    ruleCode: rule.ruleCode,
    riskLevel: rule.riskLevel,
    ruleType: rule.ruleType,
    mechanism: rule.clinicalMechanism,
    action: rule.action,
    warningMessage: rule.warningMessage,
    suggestedAction: rule.suggestedAction ?? undefined,
    sourceRef: rule.sourceRef ?? undefined,
  }
}

// 危急熔断（action=emergency_circuit_break 的所有规则：危急12词 + 绝对禁忌 + 重度肾损）
// 命中即 0ms 熔断，不调 LLM，直推 120/999
export async function detectCircuitBreak(query: string): Promise<CircuitBreak | null> {
  const rules = await prisma.clinicalRuleDDI.findMany({
    where: { action: 'emergency_circuit_break', isActive: true },
  })
  for (const rule of rules) {
    const a = splitKeywords(rule.drugKeywordA)
    const b = splitKeywords(rule.ingredientKeywordB)
    const hitA = a.some((k) => query.includes(k))
    const hitB = b.length === 0 || b.some((k) => query.includes(k))
    if (hitA && hitB) {
      return {
        level: 'L3',
        ruleCode: rule.ruleCode,
        emergencyPhones: ['120', '999'],
        message: rule.warningMessage || '您描述的症状可能提示紧急情况，请立即拨打急救电话并前往最近医院急诊科。',
      }
    }
  }
  return null
}

// 高危意图检测（妊娠/eGFR/肌痛/出血/PPI/手术 → 触发 5 项前置安全问卷）
export function detectQuizTriggers(query: string): QuizTrigger | null {
  const patterns: { tag: string; keywords: string[] }[] = [
    { tag: 'PREGNANCY', keywords: ['妊娠', '备孕', '怀孕', '哺乳', '孕期'] },
    { tag: 'EGFR', keywords: ['eGFR', '肾功能', '肾损', '肌酐', '透析', '肾衰'] },
    { tag: 'MYALGIA', keywords: ['肌痛', '肌肉酸痛', '横纹肌', '肌无力'] },
    { tag: 'BLEEDING', keywords: ['出血', '黑便', '呕血', '瘀斑', '牙龈出血'] },
    { tag: 'PPI', keywords: ['奥美拉唑', '埃索美拉唑', '兰索拉唑', '泮托拉唑', '胃药', 'ppi'] },
    { tag: 'SURGERY', keywords: ['手术', '术前', '拔牙', '开刀'] },
  ]
  const hitTags = patterns.filter((p) => p.keywords.some((k) => query.includes(k))).map((p) => p.tag)
  if (hitTags.length > 0) {
    return { tags: hitTags, reason: `命中高危意图关键词：${hitTags.join('、')}` }
  }
  return null
}

// DDI 规则检测（action=alert_pharmacist：drugKeywordA 命中 + ingredientKeywordB 命中）
export async function detectDdi(query: string): Promise<DdiHit[]> {
  const rules = await prisma.clinicalRuleDDI.findMany({
    where: { action: 'alert_pharmacist', isActive: true },
  })
  const hits: DdiHit[] = []
  for (const rule of rules) {
    const a = splitKeywords(rule.drugKeywordA)
    const b = splitKeywords(rule.ingredientKeywordB)
    const hitA = a.some((k) => query.includes(k))
    const hitB = b.length === 0 || b.some((k) => query.includes(k))
    if (hitA && hitB) hits.push(toHit(rule))
  }
  return hits
}

// 综合 DDI 冲突检测（医生端快速筛查：检测所有规则类型，不区分 action）
export async function checkDdiConflict(query: string): Promise<DdiHit[]> {
  const rules = await prisma.clinicalRuleDDI.findMany({ where: { isActive: true } })
  const hits: DdiHit[] = []
  for (const rule of rules) {
    const a = splitKeywords(rule.drugKeywordA)
    const b = splitKeywords(rule.ingredientKeywordB)
    const hitA = a.some((k) => query.includes(k))
    const hitB = b.length === 0 || b.some((k) => query.includes(k))
    if (hitA && hitB) hits.push(toHit(rule))
  }
  return hits
}

// 捆绑包冲突校验（后台保存权益包：主药名数组 + 配套成分数组）
export async function validateBundle(
  drugNames: string[],
  ingredientNames: string[]
): Promise<BundleCheckResult> {
  const rules = await prisma.clinicalRuleDDI.findMany({
    where: { ruleType: 'BUNDLE_CHECK', isActive: true },
  })
  const conflictRules: DdiHit[] = []
  for (const rule of rules) {
    const a = splitKeywords(rule.drugKeywordA)
    const b = splitKeywords(rule.ingredientKeywordB)
    const hitA = drugNames.some((d) => a.some((k) => d.includes(k)))
    const hitB = ingredientNames.some((i) => b.some((k) => i.includes(k)))
    if (hitA && hitB) conflictRules.push(toHit(rule))
  }
  return {
    conflictRules,
    requireOverride: conflictRules.some((r) => r.action === 'block_bundle'),
  }
}
