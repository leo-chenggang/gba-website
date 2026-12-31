import { describe, it, expect } from 'vitest'
import {
  calculateBundlePrice,
  multiplyToCent,
  type PricingCatalogItem,
} from '../src/lib/pricing/bundle-pricing'

// 内存 catalog（P2_02 验算例题所需 SKU 子集）
function makeCatalog(): Map<string, PricingCatalogItem> {
  const items: PricingCatalogItem[] = [
    { skuCode: 'RX-01', name: '拜新同 Adalat GITS 30mg', itemType: 'RX', courseMonths: 1, unitPriceCny: 320.0 },
    { skuCode: 'RX-16', name: '顾糖维长效 Glucophage XR 500mg', itemType: 'RX', courseMonths: 2, unitPriceCny: 244.49 },
    { skuCode: 'SUP-08', name: 'iSDG 辅酶Q10软胶囊', itemType: 'SUPPLEMENT', courseMonths: 1, unitPriceCny: 285.89 },
    { skuCode: 'SUP-03', name: 'Activitae 山楂果精华', itemType: 'SUPPLEMENT', courseMonths: 1, unitPriceCny: 528.275 },
    { skuCode: 'SUP-29', name: 'iSDG 维生素B12口服液', itemType: 'SUPPLEMENT', courseMonths: 1, unitPriceCny: 38.194 },
    { skuCode: 'DEV-01', name: '乐普心安宝 ER1', itemType: 'DEVICE_ER1', courseMonths: 0, unitPriceCny: 1810.1 },
  ]
  return new Map(items.map((i) => [i.skuCode, i]))
}

describe('P2_02 计价引擎四组验算例题', () => {
  it('A. 仅心口贴（3个月）→ 1810.10，免诊金免物流', () => {
    const r = calculateBundlePrice(3, [{ skuCode: 'DEV-01' }], makeCatalog())
    expect(r.productSubtotalCny).toBeCloseTo(1810.1, 2)
    expect(r.consultationFeeCny).toBe(0)
    expect(r.shippingTrips).toBe(0)
    expect(r.shippingFeeCny).toBe(0)
    expect(r.grandTotalCny).toBeCloseTo(1810.1, 2)
  })

  it('B. 降压+Q10 季度包（3个月）→ 1952.67', () => {
    const r = calculateBundlePrice(
      3,
      [{ skuCode: 'RX-01' }, { skuCode: 'SUP-08' }],
      makeCatalog()
    )
    // RX-01 ×3 = 960；SUP-08 ×3 = 857.67
    expect(r.productSubtotalCny).toBeCloseTo(1817.67, 2)
    expect(r.consultationFeeCny).toBe(86)
    expect(r.shippingTrips).toBe(1)
    expect(r.shippingFeeCny).toBe(49)
    expect(r.grandTotalCny).toBeCloseTo(1952.67, 2)
  })

  it('C. 顾糖维 3 个月内特例 → 379.49（限配1盒 + 1次物流）', () => {
    const r = calculateBundlePrice(3, [{ skuCode: 'RX-16' }], makeCatalog())
    const item = r.items.find((i) => i.skuCode === 'RX-16')
    expect(item?.quantity).toBe(1)
    expect(r.productSubtotalCny).toBeCloseTo(244.49, 2)
    expect(r.consultationFeeCny).toBe(86)
    expect(r.shippingTrips).toBe(1)
    expect(r.grandTotalCny).toBeCloseTo(379.49, 2)
  })

  it('D. 顾糖维年度特例（12个月）→ 1946.94（6盒 + 6次物流 + 诊金186）', () => {
    const r = calculateBundlePrice(12, [{ skuCode: 'RX-16' }], makeCatalog())
    const item = r.items.find((i) => i.skuCode === 'RX-16')
    expect(item?.quantity).toBe(6)
    expect(item?.shipmentsNeeded).toBe(6)
    expect(r.productSubtotalCny).toBeCloseTo(1466.94, 2)
    expect(r.consultationFeeCny).toBe(186)
    expect(r.shippingTrips).toBe(6)
    expect(r.shippingFeeCny).toBeCloseTo(294, 2)
    expect(r.grandTotalCny).toBeCloseTo(1946.94, 2)
  })
})

describe('P2_08 3 位小数精度（先乘数量再四舍五入至分）', () => {
  it('SUP-03 (528.275) 单盒 = 528.28', () => {
    expect(multiplyToCent(528.275, 1)).toBeCloseTo(528.28, 2)
  })
  it('SUP-03 (528.275) ×3 = 1584.83（非 1584.82）', () => {
    // 528.275 × 3 = 1584.825 → round 到分 = 1584.83
    expect(multiplyToCent(528.275, 3)).toBeCloseTo(1584.83, 2)
  })
  it('SUP-29 (38.194) 单盒 = 38.19', () => {
    expect(multiplyToCent(38.194, 1)).toBeCloseTo(38.19, 2)
  })
  it('SUP-29 (38.194) ×3 = 114.58', () => {
    // 38.194 × 3 = 114.582 → round = 114.58
    expect(multiplyToCent(38.194, 3)).toBeCloseTo(114.58, 2)
  })
})

describe('P2_02 处方药盒数上限与 OTC_ACUTE', () => {
  it('RX courseMonths=1 时 12 个月配 12 盒', () => {
    const r = calculateBundlePrice(12, [{ skuCode: 'RX-01' }], makeCatalog())
    expect(r.items.find((i) => i.skuCode === 'RX-01')?.quantity).toBe(12)
  })
  it('RX courseMonths=1 时 3 个月最多配 3 盒', () => {
    const r = calculateBundlePrice(3, [{ skuCode: 'RX-01', quantity: 99 }], makeCatalog())
    expect(r.items.find((i) => i.skuCode === 'RX-01')?.quantity).toBe(3)
  })
})
