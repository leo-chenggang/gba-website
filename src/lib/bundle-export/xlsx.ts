import ExcelJS from 'exceljs'
import type { OrderExportSnapshot } from './build-snapshot'

// ════════════════════════════════════════════════════════════════
// P2_08 Excel 4-Sheet 下单文件生成（exceljs）
// 所有汇总/行小计写入真实 Excel 公式（禁止硬编码结果）；动态文本经 sanitizeExcelText 防注入
// ════════════════════════════════════════════════════════════════

const FORMULA_TRIGGER_RE = /^[=+\-@\t\r]/

export function sanitizeExcelText(value: string | null | undefined): string {
  if (value == null) return ''
  const str = String(value)
  return FORMULA_TRIGGER_RE.test(str) ? `'${str}` : str
}

const COLORS = {
  header: 'FF1B365D',
  headerText: 'FFFFFFFF',
  l3Bg: 'FFFCE8E6',
  l3Text: 'FFC5221F',
  amberBg: 'FFFEF7E0',
  amberText: 'FFB06000',
  greenBg: 'FFE6F4EA',
  greenText: 'FF137333',
  blueBg: 'FFE8F0FE',
  blueText: 'FF1967D2',
  grandTotalBg: 'FF1B365D',
  grandTotalText: 'FFFFFFFF',
}

function levelStyle(level: string): { bg: string; text: string } {
  switch (level) {
    case 'L3_CRITICAL_WARN':
      return { bg: COLORS.l3Bg, text: COLORS.l3Text }
    case 'L2_MODERATE_WARN':
      return { bg: COLORS.amberBg, text: COLORS.amberText }
    case 'DUP_WARN':
      return { bg: COLORS.amberBg, text: COLORS.amberText }
    case 'L1_INFO_TIP':
      return { bg: COLORS.blueBg, text: COLORS.blueText }
    default:
      return { bg: 'FFFFFFFF', text: 'FF000000' }
  }
}

export async function generateBundleXlsx(snap: OrderExportSnapshot): Promise<Buffer> {
  const wb = new ExcelJS.Workbook()
  wb.creator = '港壹医 · 大湾区生命科技'
  wb.created = new Date()

  const fmtYuan = '¥#,##0.00'

  // ── Sheet 1：下单总览与费用汇总 ──
  const s1 = wb.addWorksheet('下单总览与费用汇总', {
    pageSetup: { paperSize: 9, orientation: 'landscape', fitToPage: true, fitToWidth: 1, fitToHeight: 0 },
  })
  s1.mergeCells('A1:E1')
  const titleCell = s1.getCell('A1')
  titleCell.value = sanitizeExcelText(snap.coBrandTitle)
  titleCell.font = { bold: true, size: 14, color: { argb: COLORS.header } }
  titleCell.alignment = { horizontal: 'center' }

  const meta: Array<[string, string]> = [
    ['下单参考号', snap.orderRefNo],
    ['生成时间(UTC+8)', snap.generatedAtUtc8],
    ['合作机构展示名', sanitizeExcelText(snap.partnerDisplayName ?? '（无合作机构 · 双背书版）')],
    ['官方下单联系电话', sanitizeExcelText(snap.officialContactPhone)],
    ['最高风险等级', snap.ddi.highestRiskLevel],
    ['是否需药剂师复核', snap.ddi.pharmacistReviewRequired ? '是' : '否'],
    ['客户知情确认时间', snap.acknowledgedAt ? snap.acknowledgedAt.toISOString() : '—'],
    ['DDI 警告总数', String(snap.ddi.warnings.length)],
  ]
  meta.forEach(([k, v], idx) => {
    const r = idx + 3
    s1.getCell(`A${r}`).value = k
    s1.getCell(`A${r}`).font = { bold: true }
    s1.getCell(`B${r}`).value = v
  })

  // 费用汇总（公式联动 Sheet 2）
  const detailSheet = '产品明细与疗程表'
  const lastRow = snap.itemsDetail.length + 1 // 表头占 1 行，数据从第 2 行起
  const iRange = (col: string) => `${detailSheet}!${col}2:${col}${lastRow}`
  const aRange = (col: string) => `${detailSheet}!${col}2:${col}${lastRow}`
  const feeRows = [
    { label: '处方药小计', formula: `=SUMIFS(${iRange('I')},${aRange('A')},"RX-*")` },
    { label: '保健品/OTC 小计', formula: `=SUMIFS(${iRange('I')},${aRange('A')},"SUP-*")` },
    { label: '医疗器械小计', formula: `=SUMIFS(${iRange('I')},${aRange('A')},"DEV-*")` },
  ]
  const feeStart = 13
  feeRows.forEach((f, idx) => {
    const r = feeStart + idx
    s1.getCell(`A${r}`).value = f.label
    s1.getCell(`B${r}`).value = { formula: f.formula, result: 0 }
    s1.getCell(`B${r}`).numFmt = fmtYuan
  })
  const productTotalRow = feeStart + feeRows.length // 16
  s1.getCell(`A${productTotalRow}`).value = '产品合计'
  s1.getCell(`B${productTotalRow}`).value = {
    formula: `=SUM(B${feeStart}:B${productTotalRow - 1})`,
    result: snap.pricing.productSubtotalCny,
  }
  s1.getCell(`B${productTotalRow}`).numFmt = fmtYuan

  s1.getCell(`A${productTotalRow + 1}`).value = '香港医生诊金'
  s1.getCell(`B${productTotalRow + 1}`).value = snap.pricing.consultationFeeCny
  s1.getCell(`B${productTotalRow + 1}`).numFmt = fmtYuan

  s1.getCell(`A${productTotalRow + 2}`).value = '跨境物流费'
  s1.getCell(`B${productTotalRow + 2}`).value = snap.pricing.shippingFeeCny
  s1.getCell(`B${productTotalRow + 2}`).numFmt = fmtYuan

  const grandRow = productTotalRow + 3
  s1.getCell(`A${grandRow}`).value = '应付总计'
  s1.getCell(`A${grandRow}`).font = { bold: true, color: { argb: COLORS.grandTotalText } }
  s1.getCell(`A${grandRow}`).fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: COLORS.grandTotalBg } }
  s1.getCell(`B${grandRow}`).value = {
    formula: `=SUM(B${productTotalRow + 1}:B${productTotalRow + 2})`,
    result: snap.pricing.grandTotalCny,
  }
  s1.getCell(`B${grandRow}`).numFmt = fmtYuan
  s1.getCell(`B${grandRow}`).font = { bold: true, color: { argb: COLORS.grandTotalText } }
  s1.getCell(`B${grandRow}`).fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: COLORS.grandTotalBg } }

  s1.getColumn('A').width = 24
  s1.getColumn('B').width = 34
  s1.getColumn('C').width = 14
  s1.getColumn('D').width = 14
  s1.getColumn('E').width = 14

  // ── Sheet 2：产品明细与疗程表 ──
  const s2 = wb.addWorksheet('产品明细与疗程表', {
    pageSetup: { paperSize: 9, orientation: 'landscape', fitToPage: true, fitToWidth: 1, fitToHeight: 0 },
  })
  const headers2 = ['SKU', '中国通用名', '产品名称', '香港注册号/粤械注准', '规格', '单盒疗程', '数量(盒/件)', '单价(¥)', '行小计(¥)', '审核状态']
  const h2 = s2.addRow(headers2)
  h2.eachCell((c) => {
    c.font = { bold: true, color: { argb: COLORS.headerText } }
    c.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: COLORS.header } }
    c.alignment = { horizontal: 'center', vertical: 'middle' }
  })

  snap.itemsDetail.forEach((it) => {
    const subtotalCny = Math.round(it.unitPriceCny * it.quantity * 100) / 100
    const r = s2.addRow([
      it.skuCode,
      sanitizeExcelText(it.genericName),
      sanitizeExcelText(it.name),
      sanitizeExcelText(it.regNo ?? ''),
      sanitizeExcelText(it.spec ?? ''),
      it.courseMonths === 0 ? '急性OTC' : it.courseMonths,
      it.quantity,
      it.unitPriceCny,
      subtotalCny,
      it.reviewStatus,
    ])
    r.getCell(8).numFmt = fmtYuan
    r.getCell(9).numFmt = fmtYuan
    // 行小计写入真实公式（禁止硬编码结果）
    r.getCell(9).value = {
      formula: `=ROUND(G${r.number}*H${r.number},2)`,
      result: subtotalCny,
    }
    const status = r.getCell(10)
    if (it.reviewStatus === 'PENDING_REVIEW') {
      status.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: COLORS.amberBg } }
      status.font = { color: { argb: COLORS.amberText } }
    } else {
      status.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: COLORS.greenBg } }
      status.font = { color: { argb: COLORS.greenText } }
    }
  })

  const totalRow2 = s2.addRow(['', '', '', '', '', '', '合计', '', {
    formula: `=SUM(I2:I${snap.itemsDetail.length + 1})`,
    result: snap.pricing.productSubtotalCny,
  }, ''])
  totalRow2.getCell(9).numFmt = fmtYuan
  totalRow2.getCell(9).font = { bold: true }

  s2.columns.forEach((c) => (c.width = 16))
  s2.getColumn(1).width = 10
  s2.getColumn(2).width = 22
  s2.getColumn(3).width = 30
  s2.getColumn(4).width = 16
  s2.getColumn(5).width = 18
  s2.getColumn(9).width = 15
  s2.views = [{ state: 'frozen', ySplit: 1 }]

  // ── Sheet 3：专业用药警告与确认 ──
  const s3 = wb.addWorksheet('专业用药警告与确认', {
    pageSetup: { paperSize: 9, orientation: 'landscape', fitToPage: true, fitToWidth: 1, fitToHeight: 0 },
  })
  const h3 = s3.addRow(['规则号', '严重级别', '涉及 SKU', '临床机制与风险说明', '处置与药剂师/替代建议', '客户知情确认', '确认时间(UTC+8)'])
  h3.eachCell((c) => {
    c.font = { bold: true, color: { argb: COLORS.headerText } }
    c.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: COLORS.header } }
  })
  snap.ddi.warnings.forEach((w) => {
    const st = levelStyle(w.level)
    const r = s3.addRow([
      w.ruleId,
      w.level,
      w.skuCodes.join(', '),
      sanitizeExcelText(w.summary),
      sanitizeExcelText(w.alternative?.label ?? ''),
      w.level === 'L3_CRITICAL_WARN' || w.level === 'L2_MODERATE_WARN' ? '已确认' : '仅提示(免勾选)',
      snap.acknowledgedAt ? snap.acknowledgedAt.toISOString() : '-',
    ])
    r.getCell(2).fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: st.bg } }
    r.getCell(2).font = { color: { argb: st.text }, bold: true }
    r.getCell(4).alignment = { wrapText: true, vertical: 'top' }
    r.getCell(5).alignment = { wrapText: true, vertical: 'top' }
  })
  if (snap.ddi.warnings.length === 0) {
    s3.addRow(['—', 'NONE', '—', '经确定性规则库核查，当前选包未触发已知 L2/L3 冲突', '', '', ''])
  }
  s3.getColumn(1).width = 14
  s3.getColumn(2).width = 18
  s3.getColumn(3).width = 20
  s3.getColumn(4).width = 42
  s3.getColumn(5).width = 38
  s3.getColumn(6).width = 16
  s3.getColumn(7).width = 22
  s3.views = [{ state: 'frozen', ySplit: 1 }]

  // ── Sheet 4：溯源与机构归因 ──
  const s4 = wb.addWorksheet('溯源与机构归因', {
    pageSetup: { paperSize: 9, orientation: 'landscape', fitToPage: true, fitToWidth: 1, fitToHeight: 0 },
  })
  const trace: Array<[string, string]> = [
    ['下单参考号', snap.orderRefNo],
    ['导出时间(UTC+8)', snap.generatedAtUtc8],
    ['合作机构展示名', sanitizeExcelText(snap.partnerDisplayName ?? '（无合作机构）')],
    ['联名主体', sanitizeExcelText(snap.coBrandTitle)],
    ['归因规则说明', '扫码/专属链接归因（内部编码已脱敏隐藏，不含明文机构码）'],
    ['官方下单联系电话', sanitizeExcelText(snap.officialContactPhone)],
    ['计价引擎版本', 'P2_02'],
    ['DDI 规则库版本', 'P2_06 V2.0'],
    ['知情确认版本', snap.ddi.ackCheckboxVersion],
    ['待复核 SKU 提醒', snap.pendingReviewSkus.length ? snap.pendingReviewSkus.join(', ') : '无'],
    ['合规声明', '本文件为香港持牌医生/药剂师正式审核前之选包下单确认单，不构成处方或诊疗结论。'],
  ]
  trace.forEach(([k, v]) => {
    const r = s4.addRow([k, v])
    r.getCell(1).font = { bold: true }
  })
  s4.getColumn(1).width = 24
  s4.getColumn(2).width = 58

  return Buffer.from(await wb.xlsx.writeBuffer())
}
