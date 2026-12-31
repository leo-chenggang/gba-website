// ════════════════════════════════════════════════════════════════
// P2_06 V2.0 仅警示不阻断 DDI 临床安全审查引擎（纯函数，零 DB 依赖）
// 核心铁律：任何警告均不阻断选包/导出/下单（blocked 恒为 false），
//           绝不返回 HTTP 409 临床拦截；L2/L3 命中仅置 requiresAck=true。
// 权威覆写 P2_03 旧版 block_bundle 硬拦截。
// ════════════════════════════════════════════════════════════════

export type DdiRiskLevel =
  | 'L3_CRITICAL_WARN'
  | 'L2_MODERATE_WARN'
  | 'DUP_WARN'
  | 'L1_INFO_TIP'
  | 'NONE'

export type DdiAction =
  | 'warn_critical_ack'
  | 'alert_pharmacist'
  | 'alert_duplicate'
  | 'info_tip'

export interface DdiWarning {
  ruleId: string
  level: Exclude<DdiRiskLevel, 'NONE'>
  action: DdiAction
  skuCodes: string[]
  title: string
  summary: string
  alternative?: { label: string; suggestedSkuCodes: string[] }
  citation?: string
}

export interface PatientContext {
  externalMeds?: string[] // 外部既往用药自报，如 ['WARFARIN']
}

export interface DdiEvaluation {
  blocked: false
  highestRiskLevel: DdiRiskLevel
  requiresAck: boolean
  pharmacistReviewRequired: boolean
  ackCheckboxVersion: 'v2.0-2026-12-31'
  ackCheckboxText: string
  warnings: DdiWarning[]
}

export const ACK_CHECKBOX_VERSION = 'v2.0-2026-12-31' as const
export const ACK_CHECKBOX_TEXT =
  '我已阅读上述专业用药风险提示，同意交由香港医生及药剂师最终审核确认'

// ═══ 51 品标准化 ingredientTags 完整映射（P2_04 主数据 + P2_06 新增 ARB/CCB 补充标签）═══
export const SKU_TAGS: Record<string, string[]> = {
  // 16 处方药
  'RX-01': ['ANTIHYPERTENSIVE', 'CCB'],
  'RX-02': ['ANTIHYPERTENSIVE', 'ARB', 'CCB'],
  'RX-03': ['ANTIHYPERTENSIVE', 'CCB'],
  'RX-04': ['ANTIHYPERTENSIVE', 'CCB'],
  'RX-05': ['ANTIHYPERTENSIVE', 'ARB'],
  'RX-06': ['ANTIPLATELET'],
  'RX-07': ['ANTICOAGULANT'],
  'RX-08': ['ANTICOAGULANT'],
  'RX-09': ['ANTICOAGULANT'],
  'RX-10': ['ANTIPLATELET'],
  'RX-11': ['STATIN'],
  'RX-12': ['STATIN'],
  'RX-13': ['STATIN'],
  'RX-14': ['STATIN'],
  'RX-15': ['URATE_LOWERING'],
  'RX-16': ['ANTIDIABETIC'],
  // 34 保健品 / OTC
  'SUP-01': ['SPECIAL_LIVER'],
  'SUP-02': ['SPECIAL_LIVER'],
  'SUP-03': ['HAWTHORN'],
  'SUP-04': ['RED_YEAST_RICE', 'NATTOKINASE', 'COQ10'],
  'SUP-05': ['NATTOKINASE'],
  'SUP-06': ['NATTOKINASE'],
  'SUP-07': ['NATTOKINASE', 'OMEGA3'],
  'SUP-08': ['COQ10'],
  'SUP-09': ['OMEGA3'],
  'SUP-10': ['ENZYME_DIET'],
  'SUP-11': ['ENZYME_DIET'],
  'SUP-12': ['ENZYME_DIET'],
  'SUP-13': ['ENZYME_DIET'],
  'SUP-14': ['EYE_CARE'],
  'SUP-15': ['SKIN_ANTIOX'],
  'SUP-16': ['CHARCOAL'],
  'SUP-17': ['JOBS_TEARS'],
  'SUP-18': ['VIT_B'],
  'SUP-19': ['ANTI_SUGAR'],
  'SUP-20': ['CALCIUM'],
  'SUP-21': ['CALCIUM'],
  'SUP-22': ['QUERCETIN'],
  'SUP-23': ['COQ10'],
  'SUP-24': ['WOMEN_CARE'],
  'SUP-25': ['MEN_CARE', 'MINERAL'],
  'SUP-26': ['GLUCOSAMINE'],
  'SUP-27': ['GLUCOSAMINE'],
  'SUP-28': ['JOBS_TEARS'],
  'SUP-29': ['VIT_B'],
  'SUP-30': ['MELILOT'],
  'SUP-31': ['ANTI_SUGAR'],
  'SUP-32': ['DIET_TEA'],
  'SUP-33': ['GLUCOSAMINE'], // 待核验是否含 VITAMIN_K2（见 P2-DDI-13）
  'SUP-34': ['PHENYLEPHRINE_OTC', 'ACETAMINOPHEN'],
  // 1 医疗器械
  'DEV-01': ['ECG_DEVICE'],
}

const LEVEL_ORDER: Record<DdiRiskLevel, number> = {
  L3_CRITICAL_WARN: 4,
  L2_MODERATE_WARN: 3,
  DUP_WARN: 2,
  L1_INFO_TIP: 1,
  NONE: 0,
}

function tagsOf(skuCode: string): string[] {
  return SKU_TAGS[skuCode] ?? []
}

function skusWithTag(skuCodes: string[], tag: string): string[] {
  return skuCodes.filter((s) => tagsOf(s).includes(tag))
}

function skusWithAnyTag(skuCodes: string[], tags: string[]): string[] {
  return skuCodes.filter((s) => tagsOf(s).some((t) => tags.includes(t)))
}

// 组合 A 命中（存在任一 A 类 SKU）与组合 B 命中（存在任一 B 类 SKU）
function pairHit(skuCodes: string[], a: string[], b: string[]): string[] | null {
  const aHits = skuCodes.filter((s) => a.includes(s))
  const bHits = skuCodes.filter((s) => b.includes(s))
  if (aHits.length && bHits.length) return [...aHits, ...bHits]
  return null
}

export function evaluateDdiRules(
  skuCodes: string[],
  patientContext?: PatientContext
): DdiEvaluation {
  const unique = [...new Set(skuCodes)]
  const warnings: DdiWarning[] = []

  // ═══ 15 条 DDI 规则（P2-DDI-01 .. 15）═══

  // P2-DDI-01：STATIN + 红曲（天然洛伐他汀）→ L3
  {
    const a = skusWithTag(unique, 'STATIN')
    const b = skusWithTag(unique, 'RED_YEAST_RICE')
    if (a.length && b.length) {
      warnings.push({
        ruleId: 'P2-DDI-01',
        level: 'L3_CRITICAL_WARN',
        action: 'warn_critical_ack',
        skuCodes: [...a, ...b],
        title: '他汀类与红曲成分叠加风险提示',
        summary:
          '红曲含天然洛伐他汀，与处方他汀（冠脂妥/胆固清）叠加属重复用药，显著增加肝损伤及横纹肌溶解风险。',
        alternative: { label: '专业替代建议：单纯辅酶Q10', suggestedSkuCodes: ['SUP-08', 'SUP-23'] },
        citation: 'P2_03 V2.0 / HK-51740',
      })
    }
  }

  // P2-DDI-02：抗凝/抗血小板 + 纳豆激酶 → L2
  {
    const a = skusWithAnyTag(unique, ['ANTICOAGULANT', 'ANTIPLATELET'])
    const b = skusWithTag(unique, 'NATTOKINASE')
    if (a.length && b.length) {
      warnings.push({
        ruleId: 'P2-DDI-02',
        level: 'L2_MODERATE_WARN',
        action: 'alert_pharmacist',
        skuCodes: [...a, ...b],
        title: '抗凝/抗血小板药与纳豆激酶联用出血风险',
        summary: '纳豆激酶具纤溶活性，联用可能显著增加出血风险，须药剂师评估。',
        citation: 'P2_03 V2.0',
      })
    }
  }

  // P2-DDI-03：抗凝/抗血小板 + Omega3/氨糖 → L2
  {
    const a = skusWithAnyTag(unique, ['ANTICOAGULANT', 'ANTIPLATELET'])
    const b = skusWithAnyTag(unique, ['OMEGA3', 'GLUCOSAMINE'])
    if (a.length && b.length) {
      warnings.push({
        ruleId: 'P2-DDI-03',
        level: 'L2_MODERATE_WARN',
        action: 'alert_pharmacist',
        skuCodes: [...a, ...b],
        title: '抗凝/抗血小板药与Omega-3/氨糖联用提示',
        summary: '联合服用可能轻度增强出血倾向，建议监测瘀斑/牙龈出血。',
        citation: 'P2_03 V2.0',
      })
    }
  }

  // P2-DDI-04：降压药 + 脱氧肾上腺素感冒药 → L2
  {
    const a = skusWithTag(unique, 'ANTIHYPERTENSIVE')
    const b = skusWithTag(unique, 'PHENYLEPHRINE_OTC')
    if (a.length && b.length) {
      warnings.push({
        ruleId: 'P2-DDI-04',
        level: 'L2_MODERATE_WARN',
        action: 'alert_pharmacist',
        skuCodes: [...a, ...b],
        title: '降压药与脱氧肾上腺素感冒药联用提示',
        summary: '脱氧肾上腺素收缩血管升高血压，可能削弱降压药疗效。',
        citation: 'P2_03 V2.0',
      })
    }
  }

  // P2-DDI-05：降压药 + 山楂果 → L2
  {
    const a = skusWithTag(unique, 'ANTIHYPERTENSIVE')
    const b = skusWithTag(unique, 'HAWTHORN')
    if (a.length && b.length) {
      warnings.push({
        ruleId: 'P2-DDI-05',
        level: 'L2_MODERATE_WARN',
        action: 'alert_pharmacist',
        skuCodes: [...a, ...b],
        title: '降压药与山楂果辅助降压叠加提示',
        summary: '辅助降压叠加可能，留意头晕、乏力等低血压症状。',
        citation: 'P2_03 V2.0',
      })
    }
  }

  // P2-DDI-06：阿司匹林(RX-10)/利伐沙班(RX-07~09) + 幸福伤风素(SUP-34) → L2
  {
    const hits = pairHit(unique, ['RX-10', 'RX-07', 'RX-08', 'RX-09'], ['SUP-34'])
    if (hits) {
      warnings.push({
        ruleId: 'P2-DDI-06',
        level: 'L2_MODERATE_WARN',
        action: 'alert_pharmacist',
        skuCodes: hits,
        title: '抗凝/阿司匹林与复方感冒药合用提示',
        summary: '合用须核查 NSAIDs/对乙酰氨基酚叠加及出血、肝肾负担。',
        citation: 'P2_03 V2.0',
      })
    }
  }

  // P2-DDI-07：他汀/降压药 + 槲皮素 → L2
  {
    const a = skusWithAnyTag(unique, ['STATIN'])
    const a2 = skusWithTag(unique, 'ANTIHYPERTENSIVE').filter((s) =>
      ['RX-01', 'RX-02', 'RX-03', 'RX-04'].includes(s)
    )
    const b = skusWithTag(unique, 'QUERCETIN')
    if ((a.length || a2.length) && b.length) {
      warnings.push({
        ruleId: 'P2-DDI-07',
        level: 'L2_MODERATE_WARN',
        action: 'alert_pharmacist',
        skuCodes: [...a, ...a2, ...b],
        title: '他汀/降压药与槲皮素联用提示',
        summary: '可能影响 CYP3A4/转运体，建议错峰并由药剂师评估血药浓度。',
        citation: 'P2_03 V2.0',
      })
    }
  }

  // P2-DDI-08：二甲双胍(RX-16) + 酵素/抗糖 → L2
  {
    const a = skuCodes.includes('RX-16') ? ['RX-16'] : []
    const b = skusWithAnyTag(unique, ['ENZYME_DIET', 'ANTI_SUGAR'])
    if (a.length && b.length) {
      warnings.push({
        ruleId: 'P2-DDI-08',
        level: 'L2_MODERATE_WARN',
        action: 'alert_pharmacist',
        skuCodes: [...a, ...b],
        title: '二甲双胍与节食/抗糖类保健品联用提示',
        summary: '剧烈节食或代谢干预可能增加血糖波动、低血糖及胃肠不适风险。',
        citation: 'P2_03 V2.0',
      })
    }
  }

  // P2-DDI-09：喜维肝(SPECIAL_LIVER) 单选 → L2（处方级适应症合规警示）
  {
    const a = skusWithTag(unique, 'SPECIAL_LIVER')
    if (a.length) {
      warnings.push({
        ruleId: 'P2-DDI-09',
        level: 'L2_MODERATE_WARN',
        action: 'alert_pharmacist',
        skuCodes: a,
        title: '含处方级肝病/妊娠胆汁淤积适应症描述提示',
        summary: '孕期及肝硬化患者须先经医生/药剂师审核，不可作普通保健品自由推介。',
        citation: 'P2_03 V2.0 / AUD-03',
      })
    }
  }

  // P2-DDI-10：非布司他(RX-15) + 瑞舒伐他汀(RX-11/12) → L3（BCRP 强抑制）
  {
    const hits = pairHit(unique, ['RX-15'], ['RX-11', 'RX-12'])
    if (hits) {
      warnings.push({
        ruleId: 'P2-DDI-10',
        level: 'L3_CRITICAL_WARN',
        action: 'warn_critical_ack',
        skuCodes: hits,
        title: '非布司他与瑞舒伐他汀 BCRP 强抑制叠加风险',
        summary:
          '非布司他抑制肠道 BCRP 外排，使瑞舒伐他汀血药浓度显著升高（Cmax 约 2.1 倍），增加肌病/横纹肌溶解风险。',
        alternative: { label: '专业替代建议：阿托伐他汀或别嘌醇（须医生评估）', suggestedSkuCodes: ['RX-13', 'RX-14'] },
        citation: 'PMC7719384 (2020)',
      })
    }
  }

  // P2-DDI-11：RX-02 复方 + RX-03/04(CCB) 或 RX-05(ARB) → L3（重复用药）
  {
    const hits = pairHit(unique, ['RX-02'], ['RX-03', 'RX-04', 'RX-05'])
    if (hits) {
      warnings.push({
        ruleId: 'P2-DDI-11',
        level: 'L3_CRITICAL_WARN',
        action: 'warn_critical_ack',
        skuCodes: hits,
        title: '处方同成分/同类重复用药风险',
        summary:
          '配氨氯地平属 CCB 重复叠加（低血压/水肿）；配奥美沙坦属双重 ARB/RAS 阻断（高钾/肾损伤）。建议二选一并由医生核对。',
        alternative: { label: '建议二选一并由医生核对方案', suggestedSkuCodes: [] },
        citation: 'P2_06 V2.0',
      })
    }
  }

  // P2-DDI-12：红曲(SUP-04) 单选 → L3（欧盟 2026/2677 禁用监管提示）
  {
    const a = skusWithTag(unique, 'RED_YEAST_RICE')
    if (a.length) {
      warnings.push({
        ruleId: 'P2-DDI-12',
        level: 'L3_CRITICAL_WARN',
        action: 'warn_critical_ack',
        skuCodes: a,
        title: '红曲莫纳可林欧盟禁用监管提示',
        summary:
          '欧盟 Regulation (EU) 2026/2677 已于 2026-12-29 生效，将红曲 monacolins 列入禁用清单（低至 3mg/日仍存横纹肌溶解与肝毒性风险）。',
        alternative: { label: '专业替代建议：单方辅酶Q10或纳豆激酶', suggestedSkuCodes: ['SUP-08', 'SUP-05'] },
        citation: 'Commission Regulation (EU) 2026/2677',
      })
    }
  }

  // P2-DDI-13：SUP-33(若含 VK2) + 华法林(外部) → L3（待核验 SUP-33 配料表）
  {
    const sup33HasK2 = tagsOf('SUP-33').includes('VITAMIN_K2')
    const externalWarfarin = (patientContext?.externalMeds ?? []).some((m) =>
      /warfarin|华法林|华法林钠/i.test(m)
    )
    if (sup33HasK2 && skuCodes.includes('SUP-33') && externalWarfarin) {
      warnings.push({
        ruleId: 'P2-DDI-13',
        level: 'L3_CRITICAL_WARN',
        action: 'warn_critical_ack',
        skuCodes: ['SUP-33'],
        title: '维生素 K2 拮抗华法林抗凝效果',
        summary: 'VK2 可降低华法林抗凝效果（INR 下降、血栓风险升高）。',
        citation: 'P2_06 V2.0（待核验 SUP-33 配料表）',
      })
    }
  }

  // P2-DDI-14：薏仁(SUP-17/28) 单选 → L2（妊娠禁用警示）
  {
    const a = skusWithTag(unique, 'JOBS_TEARS')
    if (a.length) {
      warnings.push({
        ruleId: 'P2-DDI-14',
        level: 'L2_MODERATE_WARN',
        action: 'alert_pharmacist',
        skuCodes: a,
        title: '薏仁提取物妊娠禁用警示',
        summary: '动物实验提示薏仁提取物可诱发子宫收缩并增加妊娠丢失风险，孕期应避免使用（哺乳期慎用）。',
        citation: 'WebMD: Job\u2019s Tears',
      })
    }
  }

  // P2-DDI-15：草木犀(MELILOT) 单选或配抗凝/抗血小板 → L2
  {
    const melilot = skusWithTag(unique, 'MELILOT')
    const anti = skusWithAnyTag(unique, ['ANTICOAGULANT', 'ANTIPLATELET'])
    if (melilot.length) {
      warnings.push({
        ruleId: 'P2-DDI-15',
        level: 'L2_MODERATE_WARN',
        action: 'alert_pharmacist',
        skuCodes: [...melilot, ...anti],
        title: '草木犀（香豆素类）肝毒性与出血警示',
        summary:
          '草木犀含香豆素，罕见易感人群可致特异质转氨酶升高/肝毒性；与抗凝/抗血小板药联用需警惕出血倾向。',
        citation: 'PMC9783661 (2022)',
      })
    }
  }

  // ═══ 9 条重复成分规则（P2-DUP-01 .. 09）═══
  const dupGroups: Array<{ ruleId: string; tag: string }> = [
    { ruleId: 'P2-DUP-01', tag: 'COQ10' },
    { ruleId: 'P2-DUP-02', tag: 'NATTOKINASE' },
    { ruleId: 'P2-DUP-03', tag: 'GLUCOSAMINE' },
    { ruleId: 'P2-DUP-04', tag: 'ENZYME_DIET' },
    { ruleId: 'P2-DUP-05', tag: 'ANTI_SUGAR' },
    { ruleId: 'P2-DUP-06', tag: 'CALCIUM' },
    { ruleId: 'P2-DUP-07', tag: 'JOBS_TEARS' },
    { ruleId: 'P2-DUP-08', tag: 'VIT_B' },
    { ruleId: 'P2-DUP-09', tag: 'SPECIAL_LIVER' },
  ]
  for (const g of dupGroups) {
    const hits = skusWithTag(unique, g.tag)
    if (hits.length >= 2) {
      warnings.push({
        ruleId: g.ruleId,
        level: 'DUP_WARN',
        action: 'alert_duplicate',
        skuCodes: hits,
        title: `重复成分提醒（${g.tag}）`,
        summary: '所选商品含相同/同类成分，建议精简避免重复摄入，但不影响下单。',
        citation: 'P2_06 V2.0',
      })
    }
  }

  // ═══ 4 条正向提示规则（P2-TIP-01 .. 04）═══
  // P2-TIP-01：活性炭间隔 2h
  if (skuCodes.includes('SUP-16')) {
    warnings.push({
      ruleId: 'P2-TIP-01',
      level: 'L1_INFO_TIP',
      action: 'info_tip',
      skuCodes: ['SUP-16'],
      title: '活性炭强吸附性提示',
      summary: '须与所有处方药及保健品间隔至少 2 小时服用，以免降低药效。',
      citation: 'P2_06 V2.0',
    })
  }
  // P2-TIP-02：钙片/牡蛎间隔 2h
  {
    const hits = skuCodes.filter((s) => ['SUP-20', 'SUP-21', 'SUP-25'].includes(s))
    if (hits.length) {
      warnings.push({
        ruleId: 'P2-TIP-02',
        level: 'L1_INFO_TIP',
        action: 'info_tip',
        skuCodes: hits,
        title: '钙片/牡蛎提取物间隔服用提示',
        summary: '与处方药建议间隔 2 小时服用。',
        citation: 'P2_06 V2.0',
      })
    }
  }
  // P2-TIP-03：他汀 + 辅酶Q10 正向补充
  {
    const a = skusWithTag(unique, 'STATIN')
    const b = skuCodes.filter((s) => ['SUP-08', 'SUP-23'].includes(s))
    if (a.length && b.length) {
      warnings.push({
        ruleId: 'P2-TIP-03',
        level: 'L1_INFO_TIP',
        action: 'info_tip',
        skuCodes: [...a, ...b],
        title: '他汀患者正向辅酶Q10补充提示',
        summary: '他汀类药物可能消耗辅酶Q10，配合单纯辅酶Q10属正向营养养护。',
        citation: 'P2_06 V2.0',
      })
    }
  }
  // P2-TIP-04：二甲双胍未配 B12 → 监测/补充提示
  if (skuCodes.includes('RX-16') && !skuCodes.includes('SUP-29')) {
    warnings.push({
      ruleId: 'P2-TIP-04',
      level: 'L1_INFO_TIP',
      action: 'info_tip',
      skuCodes: ['RX-16'],
      title: '二甲双胍长期服用 B12 监测提示',
      summary: '长期服用二甲双胍可能影响维生素 B12 水平，建议关注并考虑补充。',
      citation: 'P2_06 V2.0',
    })
  }

  // ═══ 汇总 highestRiskLevel / requiresAck / pharmacistReviewRequired ═══
  let highestRiskLevel: DdiRiskLevel = 'NONE'
  for (const w of warnings) {
    if (LEVEL_ORDER[w.level] > LEVEL_ORDER[highestRiskLevel]) {
      highestRiskLevel = w.level
    }
  }

  const requiresAck = warnings.some(
    (w) => w.level === 'L3_CRITICAL_WARN' || w.level === 'L2_MODERATE_WARN'
  )
  const pharmacistReviewRequired = warnings.some(
    (w) => w.level === 'L3_CRITICAL_WARN' || w.level === 'L2_MODERATE_WARN'
  )

  return {
    blocked: false,
    highestRiskLevel,
    requiresAck,
    pharmacistReviewRequired,
    ackCheckboxVersion: ACK_CHECKBOX_VERSION,
    ackCheckboxText: ACK_CHECKBOX_TEXT,
    warnings,
  }
}
