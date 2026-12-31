import { Prisma } from '@prisma/client'
import prisma from '@/lib/prisma'
import { validateBundle, type BundleCheckResult } from '@/lib/guardrail/ddi-checker'

// ════════════════════════════════════════════════════════════════
// LC-ONE V4.0 知识切片热同步钩子（src/lib/rag/sync.ts）
// DrugFamily / RightsSku CRUD 成功后调用，幂等 upsert KnowledgeChunk
// 下架 SKU / 停用药 → 1 秒内 AI 停止推荐（isActive=false 实时隐身）
// ════════════════════════════════════════════════════════════════

const DF_CATEGORIES = [
  { key: 'identity', label: '身份与注册资质', synonyms: '是什么药|哪个厂家|原研|仿制|注册号|分类|内地叫什么' },
  { key: 'formulation', label: '剂型工艺与核心卖点', synonyms: '剂型|工艺|控释|缓释|渗透泵|GITS|GelShield|复方|技术' },
  { key: 'indication', label: '权威适应症与指南', synonyms: '适应症|治什么|用途|功效|预防什么' },
  { key: 'usage', label: '规范用法与必读科普', synonyms: '怎么吃|怎么服用|随餐|空腹|剂量|掰开|吞服|漏服|服用方法|每天几次|什么时候吃' },
  { key: 'safety_warning', label: '不良反应与安全警示', synonyms: '副作用|不良反应|黑框|禁忌|肌肉酸痛|肝损伤|横纹肌|尿酸|血糖' },
  { key: 'ddi_storage', label: '联用提示与储存管理', synonyms: '相互作用|不能和什么一起吃|储存|保存|冷藏|避光|西柚|维生素|营养素' },
] as const

function str(v: unknown): string {
  return typeof v === 'string' ? v : ''
}

// 关键词拼接：通用名/英文名/港版名/内地对照名/盐基/HK注册号（解决中英/港陆别名精确召回）
function buildKeywords(df: Record<string, unknown>): string {
  const parts = [
    df.genericName,
    df.genericNameEn,
    df.hkBrandName,
    df.hkProductName,
    df.mainlandBrand,
    df.saltForm,
    df.regNos,
    df.hkRegNoAlt,
    df.dosageOptions,
  ]
  return parts.filter((p): p is string => typeof p === 'string' && p.length > 0).join('|')
}

// patient 切片内容（温暖通俗：两地对照、服药时机、储存、安全自检）
function patientContent(df: Record<string, unknown>, cat: string): string {
  switch (cat) {
    case 'identity':
      return [
        str(df.genericName) ? `内地通用名「${df.genericName}」` : '',
        str(df.hkBrandName) ? `港版商品名「${df.hkBrandName}」` : '',
        str(df.mainlandBrand) ? `内地原研/对照名「${df.mainlandBrand}」` : '',
      ].filter(Boolean).join('，')
    case 'formulation':
      return str(df.formulation) || str(df.techSelling)
    case 'indication':
      return str(df.indication)
    case 'usage':
      return str(df.usage)
    case 'safety_warning':
      return [str(df.adverse), str(df.blackBox)].filter(Boolean).join('\n')
    case 'ddi_storage':
      return [str(df.interaction), str(df.storageTemp) ? `储存：${df.storageTemp}` : ''].filter(Boolean).join('\n')
    default:
      return ''
  }
}

// doctor 切片内容（高密度临床：原研/仿制、规格差异、黑框、DIND、来源角标）
function doctorContent(df: Record<string, unknown>, cat: string): string {
  switch (cat) {
    case 'identity':
      return [
        df.isOriginator ? '原研药 Originator' : '国际大厂品牌仿制药 Branded Generic',
        str(df.manufacturer) ? `药厂：${df.manufacturer}` : '',
        str(df.certHolder) ? `持证商：${df.certHolder}` : '',
        str(df.regNos) ? `HK 注册号：${df.regNos}` : '',
        str(df.legalClass) ? `法定分类：${df.legalClass}` : '',
        str(df.saltForm) ? `盐基：${df.saltForm}` : '',
        str(df.hkRegNoStatus) && df.hkRegNoStatus !== 'FROZEN' ? `注册号状态：${df.hkRegNoStatus}（待药剂师实盒复核）` : '',
      ].filter(Boolean).join('；')
    case 'formulation':
      return [str(df.formulation), str(df.techIcon), str(df.dosageForm)].filter(Boolean).join('；')
    case 'indication':
      return str(df.indication)
    case 'usage':
      return str(df.usage)
    case 'safety_warning':
      return [str(df.adverse), str(df.blackBox), str(df.specWarning)].filter(Boolean).join('\n')
    case 'ddi_storage':
      return [str(df.interaction), str(df.dindNotes), str(df.storageTemp) ? `储存：${df.storageTemp}` : ''].filter(Boolean).join('\n')
    default:
      return ''
  }
}

function citationFor(df: Record<string, unknown>): string {
  const reg = str(df.regNos) ? `HK Drug Office ${df.regNos}` : 'HK Drug Office'
  return df.hkRegNoStatus !== 'FROZEN' ? `${reg}（待药剂师最终核验）` : reg
}

// 同步单个 DrugFamily → 12 片 KnowledgeChunk（6 模块 × 2 角色）
export async function syncDrugFamilyKnowledgeChunks(drugFamilyId: number, tx?: Prisma.TransactionClient): Promise<number> {
  const db = tx ?? prisma
  const df = await db.drugFamily.findUnique({ where: { id: drugFamilyId } })
  if (!df || !df.isActive) {
    await db.knowledgeChunk.updateMany({ where: { drugFamilyId }, data: { isActive: false } })
    return 0
  }
  const baseKeywords = buildKeywords(df as Record<string, unknown>)
  const citation = citationFor(df as Record<string, unknown>)
  let count = 0
  for (const cat of DF_CATEGORIES) {
    const keywords = `${baseKeywords}|${cat.synonyms}`
    for (const role of ['patient', 'doctor'] as const) {
      const content = role === 'patient' ? patientContent(df as Record<string, unknown>, cat.key) : doctorContent(df as Record<string, unknown>, cat.key)
      if (!content) continue
      const sourceKey = `df:${df.id}:${role}:${cat.key}`
      const data = {
        sourceKey,
        drugFamilyId: df.id,
        targetRole: role,
        category: cat.key,
        title: `${df.hkBrandName} · ${cat.label}`,
        keywords,
        content,
        sourceCitation: citation,
        reviewStatus: df.hkRegNoStatus === 'FROZEN' ? 'VERIFIED' : 'PENDING_REVIEW',
        isActive: true,
      }
      await db.knowledgeChunk.upsert({ where: { sourceKey }, update: data, create: data })
      count++
    }
  }
  return count
}

// 同步单个 RightsSku → 1 片 sku_overview 切片（下架即 isActive=false）
export async function syncSkuKnowledgeChunks(skuId: number, tx?: Prisma.TransactionClient): Promise<number> {
  const db = tx ?? prisma
  const sku = await db.rightsSku.findUnique({ where: { id: skuId }, include: { drugFamily: true } })
  if (!sku || !sku.isActive) {
    await db.knowledgeChunk.updateMany({ where: { skuId }, data: { isActive: false } })
    return 0
  }
  const df = sku.drugFamily
  const content = [
    `权益包：${df?.hkBrandName || ''} ${sku.dosage || ''} ${sku.tier || ''}（${sku.period || ''}）`,
    `核心药品：${sku.drugCount || ''}`,
    sku.supplement ? `配套补充剂：${sku.supplement}` : '',
    sku.otc ? `配套 OTC：${sku.otc}` : '',
    sku.hasEr1 ? '含乐普心安宝 ER1 动态心电监测' : '',
    sku.ddiWarningLevel ? `DDI 警示等级：${sku.ddiWarningLevel}` : '',
    `服务售价：${sku.price} 元（人民币）`,
  ].filter(Boolean).join('\n')
  const sourceKey = `sku:${sku.id}:both:sku_overview`
  const data = {
    sourceKey,
    skuId: sku.id,
    drugFamilyId: sku.drugFamilyId,
    targetRole: 'both',
    category: 'sku_overview',
    title: `${df?.hkBrandName || ''} ${sku.dosage || ''} ${sku.tier || ''}`,
    keywords: buildKeywords(df as Record<string, unknown>),
    content,
    sourceCitation: '港壹医权益包产品库（内部 SKU 主数据）',
    reviewStatus: 'VERIFIED',
    isActive: true,
  }
  await db.knowledgeChunk.upsert({ where: { sourceKey }, update: data, create: data })
  return 1
}

// 全量幂等重建所有 KnowledgeChunk（后台 /api/admin/knowledge/rebuild）
export async function rebuildAllKnowledgeChunks(): Promise<number> {
  const families = await prisma.drugFamily.findMany({ where: { isActive: true } })
  const skus = await prisma.rightsSku.findMany({ where: { isActive: true } })
  let count = 0
  for (const df of families) count += await syncDrugFamilyKnowledgeChunks(df.id)
  for (const sku of skus) count += await syncSkuKnowledgeChunks(sku.id)
  return count
}


// 保存权益包前的 DDI 冲突校验（主药 + 配套成分 → block_bundle/alert_pharmacist）
export async function validateSkuBundle(
  drugFamilyId: number,
  supplement?: string | null,
  otc?: string | null,
  bundledItemsJson?: string | null
): Promise<BundleCheckResult> {
  const df = await prisma.drugFamily.findUnique({ where: { id: drugFamilyId } })
  const drugNames = [df?.genericName, df?.hkBrandName, df?.genericNameEn].filter((v): v is string => !!v)
  const ingredientNames: string[] = []
  if (supplement) ingredientNames.push(supplement)
  if (otc) ingredientNames.push(otc)
  if (bundledItemsJson) {
    try {
      const arr = JSON.parse(bundledItemsJson)
      if (Array.isArray(arr)) ingredientNames.push(...arr.map(String))
    } catch {
      /* 非法 JSON 忽略 */
    }
  }
  return validateBundle(drugNames, ingredientNames)
}
