import { describe, it, expect } from 'vitest'
import ExcelJS from 'exceljs'
import { sanitizeExcelText, generateBundleXlsx } from '../src/lib/bundle-export/xlsx'
import { evaluateDdiRules } from '../src/lib/ddi/evaluate-ddi'
import { calculateBundlePrice, categoryToItemType } from '../src/lib/pricing/bundle-pricing'
import type { OrderExportSnapshot } from '../src/lib/bundle-export/build-snapshot'

function makeSnapshot(): OrderExportSnapshot {
  const skuCodes = ['RX-11', 'SUP-04']
  const products = [
    { skuCode: 'RX-11', name: '冠脂妥 Crestor 10mg', genericName: '瑞舒伐他汀钙片', regNo: 'HK-51740', spec: '10mg×28片', courseMonths: 1, unitPriceCny: 490, reviewStatus: 'VERIFIED' },
    { skuCode: 'SUP-04', name: 'Enerlab 超心力胶囊', genericName: '辅酶Q10/纳豆激酶/红曲复合配方', regNo: null, spec: '60粒', courseMonths: 1, unitPriceCny: 537.88, reviewStatus: 'VERIFIED' },
  ]
  const catalogMap = new Map(
    products.map((p) => [p.skuCode, { skuCode: p.skuCode, name: p.name, itemType: categoryToItemType(p.skuCode.startsWith('RX') ? 'RX' : 'SUPPLEMENT'), courseMonths: p.courseMonths, unitPriceCny: p.unitPriceCny }])
  )
  const pricing = calculateBundlePrice(3, [{ skuCode: 'RX-11' }, { skuCode: 'SUP-04' }], catalogMap)
  const ddi = evaluateDdiRules(skuCodes)

  return {
    orderRefNo: 'GB-20261231-ABCD',
    coBrandTitle: '友邦健康 × 大湾区香港医生协会 × 大湾区生命科技有限公司',
    partnerDisplayName: '友邦健康',
    officialContactPhone: '852-12345678',
    generatedAtUtc8: '2026-12-31 12:00:00',
    planPeriod: 3,
    pricing,
    ddi,
    acknowledgedAt: new Date('2026-12-31T04:00:00.000Z'),
    pendingReviewSkus: [],
    itemsDetail: products.map((p) => {
      const qty = pricing.items.find((i) => i.skuCode === p.skuCode)?.quantity ?? 1
      return { ...p, quantity: qty, reviewStatus: p.reviewStatus as string }
    }),
  }
}

describe('P2_08 Excel 公式注入防御', () => {
  it('=HYPERLINK(...) 被前缀单引号转义为纯文本', () => {
    expect(sanitizeExcelText('=HYPERLINK("http://evil")')).toBe("'=HYPERLINK(\"http://evil\")")
  })
  it('+cmd|... 被前缀单引号转义', () => {
    expect(sanitizeExcelText('+cmd|/c calc')).toBe("'+cmd|/c calc")
  })
  it('- 开头被转义', () => {
    expect(sanitizeExcelText('-1+2')).toBe("'-1+2")
  })
  it('@ 开头被转义', () => {
    expect(sanitizeExcelText('@SUM(A1)')).toBe("'@SUM(A1)")
  })
  it('普通文本不转义', () => {
    expect(sanitizeExcelText('友邦健康')).toBe('友邦健康')
  })
  it('null/undefined → 空串', () => {
    expect(sanitizeExcelText(null)).toBe('')
    expect(sanitizeExcelText(undefined)).toBe('')
  })
})

describe('P2_08 Excel 4-Sheet 生成与公式回读', () => {
  it('生成 4 个 Sheet 且汇总单元格含真实 formula 属性', async () => {
    const snap = makeSnapshot()
    const buf = await generateBundleXlsx(snap)

    const wb = new ExcelJS.Workbook()
    await wb.xlsx.load(buf as unknown as ArrayBuffer)
    expect(wb.worksheets.map((s) => s.name)).toEqual([
      '下单总览与费用汇总',
      '产品明细与疗程表',
      '专业用药警告与确认',
      '溯源与机构归因',
    ])

    const s1 = wb.getWorksheet('下单总览与费用汇总')!
    // 产品合计（B16）应为公式
    const productTotalCell = s1.getCell('B16')
    expect(typeof productTotalCell.formula).toBe('string')

    // 明细表行小计（I2）应为 =ROUND(G2*H2,2)
    const s2 = wb.getWorksheet('产品明细与疗程表')!
    const rowSubtotal = s2.getCell('I2')
    expect(rowSubtotal.formula).toContain('ROUND')
  })

  it('恶意客户名在单元格中被转义（不含公式）', async () => {
    const snap = makeSnapshot()
    snap.partnerDisplayName = '=HYPERLINK("http://evil")'
    const buf = await generateBundleXlsx(snap)
    const wb = new ExcelJS.Workbook()
    await wb.xlsx.load(buf as unknown as ArrayBuffer)
    const s4 = wb.getWorksheet('溯源与机构归因')!
    // 找到"合作机构展示名"行
    let found = ''
    s4.eachRow((row) => {
      if (row.getCell(1).value === '合作机构展示名') {
        found = String(row.getCell(2).value)
      }
    })
    expect(found).toBe("'=HYPERLINK(\"http://evil\")")
  })
})
