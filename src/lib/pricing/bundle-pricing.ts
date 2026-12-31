// ════════════════════════════════════════════════════════════════
// P2_02 确定性自动计价引擎（纯函数，零 DB 依赖，服务端强制重算）
// 精度铁律：金额以「厘」（0.001 元）整数运算，先乘数量再四舍五入至分，
//           彻底规避 Float 对 SUP-03(528.275)/SUP-29(38.194) 的截断误差。
// ════════════════════════════════════════════════════════════════

export type PlanPeriod = 1 | 2 | 3 | 12
export type CatalogItemType = 'RX' | 'SUPPLEMENT' | 'OTC_ACUTE' | 'DEVICE_ER1'

export interface PricingCatalogItem {
  skuCode: string
  name: string
  itemType: CatalogItemType
  courseMonths: number // RX/SUP: 1 | 2 | 3; DEVICE_ER1/OTC_ACUTE: 0
  unitPriceCny: number // 单盒/瓶/台人民币价格（元，可含 3 位小数）
}

export interface BundleSelection {
  skuCode: string
  quantity?: number // 省略则按 planPeriod 自动推荐
}

export const PRICING_RULES = {
  CONSULT_FEE_SHORT_CNY: 86,
  CONSULT_FEE_YEAR_CNY: 186,
  SHIPPING_PER_TRIP_CNY: 49,
  MAX_MONTHS_PER_SHIPMENT: 3,
} as const

export interface BundlePriceBreakdown {
  planPeriod: PlanPeriod
  items: Array<{
    skuCode: string
    name: string
    itemType: CatalogItemType
    quantity: number
    unitPriceCny: number
    subtotalCny: number
    coveredMonths: number
    shipmentsNeeded: number
    note?: string
  }>
  productSubtotalCny: number
  consultationFeeCny: number
  consultationFeeReason: string
  shippingTrips: number
  shippingFeeCny: number
  shippingFeeReason: string
  grandTotalCny: number
}

// 元 → 厘（整数，0.001 元），Math.round 吸收 Float 表示误差
export function yuanToLi(yuan: number): number {
  return Math.round(yuan * 1000)
}

// 厘整数 → 元（原样小数，供展示/回传）
export function liToYuan(li: number): number {
  return li / 1000
}

// 先乘数量再四舍五入到分（厘 × 数量 / 10 → 分，round 后 / 100 回元）
export function multiplyToCent(unitPriceYuan: number, qty: number): number {
  const liTotal = yuanToLi(unitPriceYuan) * qty
  return Math.round(liTotal / 10) / 100
}

// 标准四舍五入到分（用于诊金/物流等整数元场景）
export function round2(n: number): number {
  return Math.round((n + Number.EPSILON) * 100) / 100
}

export function calculateBundlePrice(
  planPeriod: PlanPeriod,
  selections: BundleSelection[],
  catalogMap: Map<string, PricingCatalogItem>
): BundlePriceBreakdown {
  let productSubtotalLi = 0
  let hasRx = false
  let hasSupOrOtc = false
  let rxMaxShipments = 0
  let supMaxShipments = 0

  const items = selections.map((sel) => {
    const item = catalogMap.get(sel.skuCode)
    if (!item) throw new Error(`未知商品编号: ${sel.skuCode}`)

    let qty = sel.quantity ?? 1
    let coveredMonths = 0
    let shipmentsNeeded = 0
    let note: string | undefined

    if (item.itemType === 'RX') {
      hasRx = true
      const cm = item.courseMonths === 2 ? 2 : 1
      const maxAllowed =
        planPeriod <= 3 ? (cm === 2 ? 1 : planPeriod) : Math.floor(12 / cm)
      qty = sel.quantity ? Math.min(Math.max(1, sel.quantity), maxAllowed) : maxAllowed
      coveredMonths = qty * cm

      // 特例：每盒 2 个月疗程的处方药，每次物流只计 1 盒（12 个月 6 盒 = 6 次物流）
      shipmentsNeeded =
        cm === 2 ? qty : Math.ceil(coveredMonths / PRICING_RULES.MAX_MONTHS_PER_SHIPMENT)
      if (cm === 2 && planPeriod <= 3) {
        note = '每盒最小疗程2个月，3个月以内限配1盒'
      } else if (cm === 2 && planPeriod === 12) {
        note = '每盒最小疗程2个月，全年6盒按6次物流计算'
      }
      rxMaxShipments = Math.max(rxMaxShipments, shipmentsNeeded)
    } else if (item.itemType === 'SUPPLEMENT') {
      hasSupOrOtc = true
      const cm = Math.max(1, item.courseMonths)
      const recommended = Math.max(1, Math.ceil(planPeriod / cm))
      qty = sel.quantity ? Math.max(1, sel.quantity) : recommended
      coveredMonths = qty * cm
      shipmentsNeeded = Math.ceil(coveredMonths / PRICING_RULES.MAX_MONTHS_PER_SHIPMENT)
      supMaxShipments = Math.max(supMaxShipments, shipmentsNeeded)
    } else if (item.itemType === 'OTC_ACUTE') {
      hasSupOrOtc = true
      qty = Math.max(1, sel.quantity ?? 1)
      shipmentsNeeded = 1
      supMaxShipments = Math.max(supMaxShipments, 1)
      note = '按需应急非处方药，不按慢病月度自动倍增'
    } else {
      // DEVICE_ER1
      qty = Math.max(1, sel.quantity ?? 1)
      shipmentsNeeded = 0
      note = '价格已含物流费'
    }

    const subtotalLi = yuanToLi(item.unitPriceCny) * qty
    const subtotal = Math.round(subtotalLi / 10) / 100
    productSubtotalLi += subtotalLi

    return {
      skuCode: item.skuCode,
      name: item.name,
      itemType: item.itemType,
      quantity: qty,
      unitPriceCny: item.unitPriceCny,
      subtotalCny: subtotal,
      coveredMonths,
      shipmentsNeeded,
      note,
    }
  })

  const consultationFeeCny = !hasRx
    ? 0
    : planPeriod === 12
      ? PRICING_RULES.CONSULT_FEE_YEAR_CNY
      : PRICING_RULES.CONSULT_FEE_SHORT_CNY

  const consultationFeeReason = !hasRx
    ? '不含处方药，免医生诊金'
    : planPeriod === 12
      ? '含处方药 · 12 个月年度处方医生诊金 ¥186'
      : '含处方药 · 3 个月以内医生诊金 ¥86'

  const shippingTrips = !hasRx && !hasSupOrOtc ? 0 : Math.max(rxMaxShipments, supMaxShipments)
  const shippingFeeCny = round2(shippingTrips * PRICING_RULES.SHIPPING_PER_TRIP_CNY)

  const shippingFeeReason =
    shippingTrips === 0
      ? '仅含心口贴，已含物流免额外运费'
      : `跨境物流 ${shippingTrips} 次 × ¥49/次`

  const productSubtotalCny = Math.round(productSubtotalLi / 10) / 100

  return {
    planPeriod,
    items,
    productSubtotalCny,
    consultationFeeCny,
    consultationFeeReason,
    shippingTrips,
    shippingFeeCny,
    shippingFeeReason,
    grandTotalCny: round2(productSubtotalCny + consultationFeeCny + shippingFeeCny),
  }
}

// category → CatalogItemType（供 loadCatalog 从 BundleProduct 映射）
export function categoryToItemType(category: string): CatalogItemType {
  switch (category) {
    case 'RX':
      return 'RX'
    case 'SUPPLEMENT':
    case 'SPECIAL_LIVER_CARE':
      return 'SUPPLEMENT'
    case 'OTC_ACUTE':
      return 'OTC_ACUTE'
    case 'DEVICE':
      return 'DEVICE_ER1'
    default:
      return 'SUPPLEMENT'
  }
}
