import prisma from '@/lib/prisma'
import { AppError } from '@/lib/errors'
import { evaluateDdiRules, type DdiEvaluation } from '@/lib/ddi/evaluate-ddi'
import {
  calculateBundlePrice,
  categoryToItemType,
  type PlanPeriod,
  type BundlePriceBreakdown,
} from '@/lib/pricing/bundle-pricing'
import { formatCoBrandText } from '@/lib/cobrand'
import { generateOrderRefNo } from '@/lib/gate/code'

// ════════════════════════════════════════════════════════════════
// P2_08 服务端导出共享快照（Zero Client Trust）
// 强制重新查库 → evaluateDdiRules(P2_06) → calculateBundlePrice(P2_02) → 归因快照
// 绝不信任前端金额/警告/机构名；绝不返回 409 临床拦截
// ════════════════════════════════════════════════════════════════

export interface ExportItem {
  skuCode: string
  quantity: number
  courseMonths?: number
}

export interface DdiAcknowledgementInput {
  acknowledged: boolean
  ackCheckboxVersion?: string
  acknowledgedRuleCodes?: string[]
}

export interface OrderExportSnapshot {
  orderRefNo: string
  coBrandTitle: string
  partnerDisplayName: string | null
  officialContactPhone: string
  generatedAtUtc8: string
  planPeriod: PlanPeriod
  pricing: BundlePriceBreakdown
  ddi: DdiEvaluation
  acknowledgedAt: Date | null
  pendingReviewSkus: string[]
  itemsDetail: Array<{
    skuCode: string
    name: string
    genericName: string
    regNo: string | null
    spec: string | null
    courseMonths: number
    quantity: number
    unitPriceCny: number
    reviewStatus: string
  }>
}

export async function buildOrderExportSnapshot(args: {
  planPeriod: PlanPeriod
  items: ExportItem[]
  customer?: { displayName?: string; contactPhoneMasked?: string }
  ddiAcknowledgement?: DdiAcknowledgementInput
  patientContext?: { externalMeds?: string[] }
  partnerOrgId?: string | null
  partnerDisplayName?: string | null
}): Promise<OrderExportSnapshot> {
  const skuCodes = args.items.map((i) => i.skuCode)

  const products = await prisma.bundleProduct.findMany({
    where: { skuCode: { in: skuCodes }, isActive: true },
  })
  const productMap = new Map(products.map((p) => [p.skuCode, p]))
  const missing = skuCodes.filter((s) => !productMap.has(s))
  if (missing.length) {
    throw new AppError('VALIDATION_ERROR', `未知或已下架商品编号: ${missing.join(', ')}`, 400)
  }

  // 1. DDI 仅警示审查
  const ddi = evaluateDdiRules(skuCodes, args.patientContext)

  // 2. ACK 校验：requiresAck 但未勾选 → 400 ACK_REQUIRED（绝不 409）
  if (ddi.requiresAck) {
    const ack = args.ddiAcknowledgement
    const acknowledged = ack?.acknowledged === true
    const ruleCodes = ddi.warnings
      .filter((w) => w.level === 'L3_CRITICAL_WARN' || w.level === 'L2_MODERATE_WARN')
      .map((w) => w.ruleId)
    const allCovered =
      acknowledged &&
      ruleCodes.every((rc) => ack?.acknowledgedRuleCodes?.includes(rc))
    if (!allCovered) {
      throw new AppError(
        'ACK_REQUIRED',
        '请先勾选知情确认框（已阅读并同意交由香港医生及药剂师最终审核确认）',
        400
      )
    }
  }

  // 3. 服务端强制重算价格
  const catalogMap = new Map(
    products.map((p) => [
      p.skuCode,
      {
        skuCode: p.skuCode,
        name: p.name,
        itemType: categoryToItemType(p.category),
        courseMonths: p.courseMonths,
        unitPriceCny: p.unitPriceCny,
      },
    ])
  )
  const pricing = calculateBundlePrice(
    args.planPeriod,
    args.items.map((i) => ({ skuCode: i.skuCode, quantity: i.quantity })),
    catalogMap
  )

  // 4. 归因快照 + 联名（无明文机构码）
  const settings = await prisma.siteSettings.findFirst()
  const officialPhone = settings?.phone ?? ''
  const partnerDisplayName = args.partnerDisplayName ?? null
  const coBrandTitle = formatCoBrandText(partnerDisplayName)

  // 5. 单号 + UTC+8 时间
  const orderRefNo = generateOrderRefNo()
  const generatedAtUtc8 = new Intl.DateTimeFormat('zh-CN', {
    timeZone: 'Asia/Hong_Kong',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hour12: false,
  }).format(new Date())

  const pendingReviewSkus = products
    .filter((p) => p.reviewStatus === 'PENDING_REVIEW')
    .map((p) => p.skuCode)

  const itemsDetail = args.items.map((i) => {
    const p = productMap.get(i.skuCode)!
    const qty = pricing.items.find((pi) => pi.skuCode === i.skuCode)?.quantity ?? i.quantity
    return {
      skuCode: p.skuCode,
      name: p.name,
      genericName: p.genericName,
      regNo: p.regNo,
      spec: p.spec,
      courseMonths: p.courseMonths,
      quantity: qty,
      unitPriceCny: p.unitPriceCny,
      reviewStatus: p.reviewStatus,
    }
  })

  const acknowledgedAt =
    ddi.requiresAck && args.ddiAcknowledgement?.acknowledged ? new Date() : null

  return {
    orderRefNo,
    coBrandTitle,
    partnerDisplayName,
    officialContactPhone: officialPhone,
    generatedAtUtc8,
    planPeriod: args.planPeriod,
    pricing,
    ddi,
    acknowledgedAt,
    pendingReviewSkus,
    itemsDetail,
  }
}
