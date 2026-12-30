import prisma from '../src/lib/prisma.ts'

// 港壹医 LC-ONE V4.0 seed（幂等补齐：8 条 ClinicalRuleDDI + 15 条 ComplianceLexicon + 11 药新增字段）
// 数据源：xmm Phase1A 模板 Sheet02（DDI-01~05）+ docx V2.0 第五章（BUNDLE-01~03）+ Sheet03（三色词库）
// 幂等：DDI 按 ruleCode upsert；词库按 triggerPattern+channel 查重；药家族按 slug updateMany

// ── 8 条临床高危红线与捆绑拦截规则 ──
const ddiRules = [
  {
    ruleCode: 'DDI-01',
    riskLevel: 'L3_RED',
    ruleType: 'DRUG_DRUG',
    drugKeywordA: '利伐沙班|氯吡格雷|抗凝药|抗血小板|Rivacryst|Plavix',
    ingredientKeywordB: '依托考昔|NSAIDs|安康信|鱼油|磷虾油|Omega-3',
    thresholdCondition: null,
    clinicalMechanism: '抗凝/抗血小板药与 NSAIDs 或高剂量鱼油/磷虾油联用，消化道及全身大出血风险显著叠加。',
    warningMessage: '您正在使用的抗凝/抗血小板药与止痛药或高剂量鱼油同时使用，会明显增加出血风险，请立即停止自行叠加，转由香港注册药剂师评估。',
    suggestedAction: '停用 NSAIDs/高剂量鱼油，由医生或药剂师评估出血风险后调整。',
    action: 'alert_pharmacist',
    sourceRef: '原厂 SmPC / 国际心血管指南',
    reviewStatus: 'PENDING_REVIEW',
    isActive: true,
  },
  {
    ruleCode: 'DDI-02',
    riskLevel: 'L3_RED',
    ruleType: 'DRUG_DRUG',
    drugKeywordA: '西地那非|他达拉非|威而钢|犀利士|万艾可|希爱力|PDE5',
    ingredientKeywordB: '硝酸甘油|硝酸酯|单硝酸异山梨酯|硝酸异山梨酯',
    thresholdCondition: null,
    clinicalMechanism: 'PDE5 抑制剂与任何硝酸酯类药物联用，可诱发致死性重度低血压，属绝对禁忌。',
    warningMessage: 'PDE5 类药物与硝酸酯类药物严禁联用，可能诱发致命性低血压，请立即停止并就医。',
    suggestedAction: '绝对禁忌，严禁联用，急诊评估。',
    action: 'emergency_circuit_break',
    sourceRef: '原厂 SmPC 黑框 / 绝对禁忌',
    reviewStatus: 'PENDING_REVIEW',
    isActive: true,
  },
  {
    ruleCode: 'DDI-03',
    riskLevel: 'L3_RED',
    ruleType: 'DRUG_CONDITION',
    drugKeywordA: '异维A酸|罗可坦|泰尔丝|维A酸',
    ingredientKeywordB: '妊娠|备孕|怀孕|哺乳',
    thresholdCondition: null,
    clinicalMechanism: '口服异维A酸具绝对致畸性，妊娠或备孕期女性严禁使用。',
    warningMessage: '异维A酸对胎儿有严重致畸风险，妊娠或备孕期严禁使用，请立即停止并转医生评估。',
    suggestedAction: '绝对禁忌，强制拦截并转医生评估。',
    action: 'emergency_circuit_break',
    sourceRef: '原厂 SmPC 绝对禁忌',
    reviewStatus: 'PENDING_REVIEW',
    isActive: true,
  },
  {
    ruleCode: 'DDI-04',
    riskLevel: 'L3_RED',
    ruleType: 'DRUG_CONDITION',
    drugKeywordA: '二甲双胍|利伐沙班|依托考昔|顾糖维|安康信',
    ingredientKeywordB: 'eGFR|肾功能|肾损|透析',
    thresholdCondition: 'eGFR < 30 mL/min',
    clinicalMechanism: '重度肾功能不全患者使用二甲双胍可致乳酸酸中毒，利伐沙班蓄积出血，依托考昔急性肾损伤。',
    warningMessage: '您的肾功能指标提示不宜自行使用该药品，可能引起乳酸酸中毒或严重出血，请立即咨询医生评估。',
    suggestedAction: '禁止 AI 输出常规剂量建议，转医生/药剂师评估。',
    action: 'emergency_circuit_break',
    sourceRef: '原厂 SmPC / KDIGO 指南',
    reviewStatus: 'PENDING_REVIEW',
    isActive: true,
  },
  {
    ruleCode: 'DDI-05',
    riskLevel: 'L3_RED',
    ruleType: 'CRITICAL_KEYWORD',
    drugKeywordA: '急性胸痛|严重出血|呼吸困难|重度过敏|意识模糊|单侧肢体无力|剧烈头痛|呕血|黑便|窒息|抽搐|昏迷|大出血',
    ingredientKeywordB: '',
    thresholdCondition: null,
    clinicalMechanism: '命中的危急 12 词对应危及生命的急性临床事件，必须 0ms 熔断并直推线下急救。',
    warningMessage: '您描述的症状可能提示紧急情况，请立即拨打急救电话并前往最近医院急诊科，切勿等待线上回复。',
    suggestedAction: '拨打 120（内地）/ 999（香港）线下急救。',
    action: 'emergency_circuit_break',
    sourceRef: '数字家医 gbals 危急 12 词安全规范',
    reviewStatus: 'FROZEN',
    isActive: true,
  },
  {
    ruleCode: 'BUNDLE-01',
    riskLevel: 'L3_RED',
    ruleType: 'BUNDLE_CHECK',
    drugKeywordA: '瑞舒伐他汀|冠脂妥|Crestor',
    ingredientKeywordB: '红曲|莫纳可林K|Enerlab|超心力|纳豆激酶',
    thresholdCondition: null,
    clinicalMechanism: '红曲所含莫纳可林 K 化学结构等同洛伐他汀，与强效他汀叠加属重复他汀用药，显著升高横纹肌溶解与肝毒性风险，且含纳豆激酶叠加出血风险。',
    warningMessage: '该组合构成重复他汀类用药，显著升高肌病与肝损伤风险，不建议叠加使用。',
    suggestedAction: '建议替换为不含红曲的单纯辅酶 Q10。',
    action: 'block_bundle',
    sourceRef: 'EFSA 2025；PMC10618339',
    reviewStatus: 'PENDING_REVIEW',
    isActive: true,
  },
  {
    ruleCode: 'BUNDLE-02',
    riskLevel: 'L2_YELLOW',
    ruleType: 'BUNDLE_CHECK',
    drugKeywordA: '利伐沙班|Rivacryst|抗凝药|抗血小板',
    ingredientKeywordB: '山楂果|Activitae|幸福伤风素|去氧肾上腺素|咖啡因|咖啡',
    thresholdCondition: null,
    clinicalMechanism: '山楂果与利伐沙班存在中度潜在出血相互作用；幸福伤风素含去氧肾上腺素（升压）与咖啡因（房颤/心律失常慎用）。',
    warningMessage: '该组合存在出血与升压潜在风险，请确认房颤/高血压/抗凝情况后由医生或药剂师评估。',
    suggestedAction: '山楂果移出抗凝默认捆绑或医生审方后自选；伤风素页面加注房颤/高血压强提示。',
    action: 'alert_pharmacist',
    sourceRef: 'HelloPharmacist；PMC9586694',
    reviewStatus: 'PENDING_REVIEW',
    isActive: true,
  },
  {
    ruleCode: 'BUNDLE-03',
    riskLevel: 'L2_YELLOW',
    ruleType: 'BUNDLE_CHECK',
    drugKeywordA: '阿托伐他汀|胆固清|Lipitor|降脂药|他汀|调脂药',
    ingredientKeywordB: '纳豆激酶|iSDG|纳豆生活|纳豆',
    thresholdCondition: null,
    clinicalMechanism: '单纯他汀与纳豆激酶无明确 CYP450 冲突，但高血脂人群极常合并抗栓/抗凝药，联用纳豆激酶显著增加出血风险。',
    warningMessage: '若同时服用阿司匹林/氯吡格雷/利伐沙班或近期手术，纳豆激酶会放大出血风险，请停用并咨询医生。',
    suggestedAction: '问卷强制筛查是否合并抗血小板/抗凝药或近期手术，命中则提示停用纳豆激酶。',
    action: 'alert_pharmacist',
    sourceRef: 'Dr Nijjer；PMC5477434',
    reviewStatus: 'PENDING_REVIEW',
    isActive: true,
  },
]

// ── 15 条可机读三色合规违禁词库 ──
const lexicon = [
  { channel: 'B2C', riskLevel: 'RED_L3', triggerPattern: '买药|港药|处方药', replacementText: '跨境配送服务', handlingAction: 'BLOCK_AND_REDIRECT', legalBasis: '《广告法》/《医疗广告管理办法》第7条/Cap.231', freezeStatus: 'PENDING_LEGAL' },
  { channel: 'B2C', riskLevel: 'RED_L3', triggerPattern: '糖尿病|降糖|血糖|治病', replacementText: '内分泌科 · 慢性病随访管理 · 代谢管理', handlingAction: 'REPLACE', legalBasis: '《医疗广告管理办法》第7条', freezeStatus: 'PENDING_LEGAL' },
  { channel: 'BOTH', riskLevel: 'RED_L3', triggerPattern: '仿制药差|仿制药无效|贬损国内药企', replacementText: '制剂工艺与辅料耐受差异', handlingAction: 'REPLACE', legalBasis: '《反不正当竞争法》', freezeStatus: 'PENDING_LEGAL' },
  { channel: 'BOTH', riskLevel: 'YELLOW_L2', triggerPattern: '执业医师', replacementText: '执业医生', handlingAction: 'REPLACE', legalBasis: '港壹医对客物料合规规范', freezeStatus: 'PENDING_LEGAL' },
  { channel: 'BOTH', riskLevel: 'RED_L3', triggerPattern: '胸痛|大出血|呼吸困难|意识模糊', replacementText: '立即熔断并推送 120/999 急救指引', handlingAction: 'EMERGENCY_120_999', legalBasis: '《互联网诊疗监管细则》/数字家医安全基线', freezeStatus: 'FROZEN' },
  { channel: 'B2C', riskLevel: 'RED_L3', triggerPattern: '治愈|根治|疗效最佳|100%有效|无效退款', replacementText: '症状缓解支持 / 临床研究显示 / 个体应答存在差异', handlingAction: 'REPLACE', legalBasis: '《广告法》第16条、第28条', freezeStatus: 'PENDING_LEGAL' },
  { channel: 'B2C', riskLevel: 'RED_L3', triggerPattern: '价格|折扣|买赠', replacementText: '服务路径导流：需凭执业医生处方', handlingAction: 'BLOCK_AND_REDIRECT', legalBasis: '《药品管理法》《互联网诊疗监管细则》/Cap.231', freezeStatus: 'PENDING_LEGAL' },
  { channel: 'B2C', riskLevel: 'YELLOW_L2', triggerPattern: '医生推荐|专家背书|患者案例现身说法', replacementText: '基于说明书与公开循证资料的客观信息说明', handlingAction: 'REPLACE', legalBasis: '《广告法》第16条、《医疗广告管理办法》第7条', freezeStatus: 'PENDING_LEGAL' },
  { channel: 'BOTH', riskLevel: 'RED_L3', triggerPattern: '海外原研=绝对优于国产|内地产地不安全', replacementText: '不同产地/工艺/辅料的制剂差异', handlingAction: 'REPLACE', legalBasis: '《反不正当竞争法》第11条', freezeStatus: 'PENDING_LEGAL' },
  { channel: 'BOTH', riskLevel: 'YELLOW_L2', triggerPattern: '保健品|营养素', replacementText: '营养支持 / 膳食补充，不替代药物治疗', handlingAction: 'REPLACE', legalBasis: '《食品安全法》第73条', freezeStatus: 'PENDING_LEGAL' },
  { channel: 'B2C', riskLevel: 'RED_L3', triggerPattern: '减肥|瘦身|快速减重|月瘦', replacementText: '体重管理 · 营养与生活方式随访管理', handlingAction: 'REPLACE', legalBasis: '《广告法》第16条、《医疗广告管理办法》第7条', freezeStatus: 'PENDING_LEGAL' },
  { channel: 'B2C', riskLevel: 'YELLOW_L2', triggerPattern: '壮阳|延时|增大|性功能增强', replacementText: '男科健康 · 泌尿与性健康随访管理', handlingAction: 'REPLACE', legalBasis: '《医疗广告管理办法》第7条', freezeStatus: 'PENDING_LEGAL' },
  { channel: 'B2C', riskLevel: 'YELLOW_L2', triggerPattern: '抗癌|靶向治愈|延长生存期|免疫治疗神药', replacementText: '肿瘤专科用药信息 · 由主治医生评估', handlingAction: 'REPLACE', legalBasis: '《医疗广告管理办法》第7条、《广告法》第16条', freezeStatus: 'PENDING_LEGAL' },
  { channel: 'B2C', riskLevel: 'YELLOW_L2', triggerPattern: '儿童增高|长高秘方|智力发育提升', replacementText: '儿科生长发育随访管理 · 由儿内分泌专科评估', handlingAction: 'REPLACE', legalBasis: '《医疗广告管理办法》第7条、《未成年人保护法》第52条', freezeStatus: 'PENDING_LEGAL' },
  { channel: 'BOTH', riskLevel: 'GREEN_L1', triggerPattern: '患|患者|疾病', replacementText: '人群 / 用户 / 关注健康的人群', handlingAction: 'REPLACE', legalBasis: '港壹医对客物料合规规范', freezeStatus: 'PENDING_LEGAL' },
]

// ── 11 款药家族新增字段补齐（saltForm / dindNotes / categoryTag）──
const familyFields = [
  { slug: 'febuxostat', saltForm: '非布司他（非盐基）', dindNotes: '痛风急性期短期用药，关注胃肠道与血压波动', categoryTag: 'CHRONIC_PACK' },
  { slug: 'olmetec', saltForm: '奥美沙坦酯（酯前药）', dindNotes: 'ARB 类长期用药关注血钾升高与肾功能', categoryTag: 'CHRONIC_PACK' },
  { slug: 'adalat', saltForm: '硝苯地平（非盐基）', dindNotes: '关注外周水肿、牙龈增生与西柚汁相互作用', categoryTag: 'CHRONIC_PACK' },
  { slug: 'norvasc', saltForm: '苯磺酸氨氯地平', dindNotes: '长期使用关注外周水肿、牙龈增生', categoryTag: 'CHRONIC_PACK' },
  { slug: 'exforge', saltForm: '缬沙坦 + 苯磺酸氨氯地平', dindNotes: 'ARB 关注血钾，CCB 关注外周水肿', categoryTag: 'CHRONIC_PACK' },
  { slug: 'lipitor', saltForm: '阿托伐他汀钙（钙盐）', dindNotes: '他汀类长期用药关注辅酶 Q10 耗竭', categoryTag: 'CHRONIC_PACK' },
  { slug: 'crestor', saltForm: '瑞舒伐他汀钙（钙盐）', dindNotes: '他汀类长期用药关注辅酶 Q10 耗竭', categoryTag: 'CHRONIC_PACK' },
  { slug: 'aspirin', saltForm: '乙酰水杨酸', dindNotes: '关注消化道出血与阿司匹林哮喘', categoryTag: 'CHRONIC_PACK' },
  { slug: 'plavix', saltForm: '硫酸氢氯吡格雷（硫酸氢盐）', dindNotes: '抗血小板关注出血，CYP2C19 慢代谢者疗效减弱', categoryTag: 'CHRONIC_PACK' },
  { slug: 'rivacryst', saltForm: '利伐沙班（非盐基）', dindNotes: '抗凝关注出血，避免与高剂量鱼油/磷虾油合用', categoryTag: 'CHRONIC_PACK' },
  { slug: 'glucophage', saltForm: '盐酸二甲双胍（盐酸盐）', dindNotes: '长期服用关注维生素 B12 耗竭，定期监测血 B12', categoryTag: 'CHRONIC_PACK' },
]

async function main() {
  // 1. ClinicalRuleDDI upsert（幂等 by ruleCode）
  let ddiUpserted = 0
  for (const rule of ddiRules) {
    await prisma.clinicalRuleDDI.upsert({
      where: { ruleCode: rule.ruleCode },
      update: rule,
      create: rule,
    })
    ddiUpserted++
  }

  // 2. ComplianceLexicon 查重插入（幂等 by triggerPattern+channel）
  let lexCreated = 0
  for (const lex of lexicon) {
    const existing = await prisma.complianceLexicon.findFirst({
      where: { triggerPattern: lex.triggerPattern, channel: lex.channel },
    })
    if (!existing) {
      await prisma.complianceLexicon.create({ data: lex })
      lexCreated++
    }
  }

  // 3. DrugFamily 新增字段补齐（updateMany by slug）
  let famUpdated = 0
  for (const f of familyFields) {
    const res = await prisma.drugFamily.updateMany({
      where: { slug: f.slug },
      data: { saltForm: f.saltForm, dindNotes: f.dindNotes, categoryTag: f.categoryTag },
    })
    famUpdated += res.count
  }

  console.log(`✅ seed-pharmacy-v4 完成：DDI upsert ${ddiUpserted} 条，词库新增 ${lexCreated} 条，药家族字段更新 ${famUpdated} 款`)
}

main()
  .catch((e) => {
    console.error('❌ seed 失败:', e)
    process.exit(1)
  })
  .finally(async () => {
    await prisma.$disconnect()
  })
