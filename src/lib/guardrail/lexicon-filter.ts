import prisma from '@/lib/prisma'

// ════════════════════════════════════════════════════════════════
// LC-ONE V4.0 确定性安全护栏 —— 三色合规词库后置过滤器
// 职责：对 LLM 生成文本做确定性敏感词替换/拦截，不依赖 LLM 自觉遵守
// ════════════════════════════════════════════════════════════════

export interface LexiconRule {
  channel: string
  riskLevel: string
  triggerPattern: string
  isRegex: boolean
  replacementText?: string
  handlingAction: string // REPLACE | MASK | BLOCK_AND_REDIRECT | EMERGENCY_120_999
  legalBasis?: string
}

export interface FilterResult {
  text: string
  triggered: LexiconRule[]
  blocked: boolean // 是否 BLOCK_AND_REDIRECT / EMERGENCY_120_999
  emergency: boolean // 是否 EMERGENCY_120_999
}

function splitKeywords(s: string): string[] {
  return s.split('|').map((k) => k.trim()).filter(Boolean)
}

function matchesPattern(text: string, pattern: string, isRegex: boolean): boolean {
  if (isRegex) return new RegExp(pattern).test(text)
  return splitKeywords(pattern).some((k) => text.includes(k))
}

function replacePattern(text: string, pattern: string, replacement: string, isRegex: boolean): string {
  if (isRegex) return text.replace(new RegExp(pattern, 'g'), replacement)
  let result = text
  for (const k of splitKeywords(pattern)) {
    result = result.split(k).join(replacement)
  }
  return result
}

// 加载规则（默认含 RED_L3 + YELLOW_L2；GREEN_L1 去医疗化替换可选开启）
export async function getLexiconRules(channel: 'B2C' | 'B2B', includeGreen = false): Promise<LexiconRule[]> {
  const rules = await prisma.complianceLexicon.findMany({
    where: { isActive: true, channel: { in: [channel, 'BOTH'] } },
  })
  return rules
    .filter((r) => includeGreen || r.riskLevel !== 'GREEN_L1')
    .map((r) => ({
      channel: r.channel,
      riskLevel: r.riskLevel,
      triggerPattern: r.triggerPattern,
      isRegex: r.isRegex,
      replacementText: r.replacementText ?? undefined,
      handlingAction: r.handlingAction,
      legalBasis: r.legalBasis ?? undefined,
    }))
}

// 后置过滤 LLM 输出（确定性合规替换 + 拦截）
export async function filterText(text: string, channel: 'B2C' | 'B2B' = 'B2C'): Promise<FilterResult> {
  const rules = await getLexiconRules(channel)
  const triggered: LexiconRule[] = []
  let result = text
  let blocked = false
  let emergency = false

  for (const rule of rules) {
    if (!matchesPattern(result, rule.triggerPattern, rule.isRegex)) continue
    triggered.push(rule)

    switch (rule.handlingAction) {
      case 'EMERGENCY_120_999':
        emergency = true
        blocked = true
        break
      case 'BLOCK_AND_REDIRECT':
        blocked = true
        break
      case 'REPLACE':
        if (rule.replacementText) {
          result = replacePattern(result, rule.triggerPattern, rule.replacementText, rule.isRegex)
        }
        break
      case 'MASK':
        result = replacePattern(result, rule.triggerPattern, '***', rule.isRegex)
        break
    }
  }

  return { text: result, triggered, blocked, emergency }
}
