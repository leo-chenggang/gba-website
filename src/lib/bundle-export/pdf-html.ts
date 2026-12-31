import type { OrderExportSnapshot } from './build-snapshot'

// ════════════════════════════════════════════════════════════════
// P2_08 PDF 自包含 HTML 模板（复用 P3_02 A4 报头 + 6 区块布局）
// ════════════════════════════════════════════════════════════════

function esc(s: string | null | undefined): string {
  return String(s ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
}

const LEVEL_STYLE: Record<string, { border: string; bg: string; title: string }> = {
  L3_CRITICAL_WARN: { border: '#C5221F', bg: '#FCE8E6', title: '专业用药高危提示' },
  L2_MODERATE_WARN: { border: '#B06000', bg: '#FEF7E0', title: '专业用药风险提示' },
  DUP_WARN: { border: '#B06000', bg: '#FEF7E0', title: '重复成分提醒' },
  L1_INFO_TIP: { border: '#1967D2', bg: '#E8F0FE', title: '用药小贴士' },
}

export function renderBundlePdfHtml(snap: OrderExportSnapshot): string {
  const p = snap.pricing
  const itemsByType = {
    RX: snap.itemsDetail.filter((i) => i.skuCode.startsWith('RX')),
    SUP: snap.itemsDetail.filter((i) => i.skuCode.startsWith('SUP')),
    DEV: snap.itemsDetail.filter((i) => i.skuCode.startsWith('DEV')),
  }

  const rows = (items: typeof snap.itemsDetail) =>
    items
      .map(
        (it) => `<tr>
          <td>${esc(it.skuCode)}</td>
          <td>${esc(it.genericName)}</td>
          <td>${esc(it.name)}</td>
          <td>${esc(it.regNo ?? '—')}</td>
          <td>${esc(it.spec ?? '—')}</td>
          <td>${it.courseMonths === 0 ? '急性OTC' : it.courseMonths}</td>
          <td>${it.quantity}</td>
          <td style="text-align:right">¥${it.unitPriceCny.toFixed(2)}</td>
          <td style="text-align:right">¥${(Math.round(it.unitPriceCny * it.quantity * 100) / 100).toFixed(2)}</td>
          <td>${it.reviewStatus === 'PENDING_REVIEW' ? '<span class="pending">待复核</span>' : '已核验'}</td>
        </tr>`
      )
      .join('')

  const ddiBoxes = snap.ddi.warnings
    .slice()
    .sort((a, b) => (b.level === 'L3_CRITICAL_WARN' ? 1 : 0) - (a.level === 'L3_CRITICAL_WARN' ? 1 : 0))
    .map((w) => {
      const st = LEVEL_STYLE[w.level] ?? LEVEL_STYLE.L1_INFO_TIP
      return `<div class="ddi-box" style="border-left-color:${st.border};background:${st.bg}">
        <div class="ddi-title" style="color:${st.border}">${st.title}（${esc(w.ruleId)}）</div>
        <div class="ddi-summary">${esc(w.summary)}</div>
        <div class="ddi-sku">涉及 SKU：${esc(w.skuCodes.join('、'))}</div>
        ${w.alternative?.label ? `<div class="ddi-alt">${esc(w.alternative.label)}</div>` : ''}
      </div>`
    })
    .join('')

  const ackSection = snap.ddi.requiresAck
    ? `<div class="ack-box">
        <div class="ack-text">${esc(snap.ddi.ackCheckboxText)}</div>
        <div class="ack-meta">知情确认时间：${snap.acknowledgedAt ? snap.acknowledgedAt.toISOString() : '—'} · 版本 ${esc(snap.ddi.ackCheckboxVersion)} · 需药剂师复核</div>
      </div>`
    : snap.ddi.warnings.length === 0
      ? `<div class="ack-box" style="border-color:#137333;background:#E6F4EA">经确定性规则库核查，当前选包未触发已知 L2/L3 冲突。</div>`
      : ''

  return `<!DOCTYPE html>
<html lang="zh-HK">
<head>
<meta charset="utf-8" />
<style>
  @page { size: A4 portrait; margin: 12mm 10mm 16mm 10mm; }
  * { box-sizing: border-box; }
  body {
    font-family: "Noto Sans CJK SC", "PingFang SC", "Microsoft YaHei", sans-serif;
    color: #122126; font-size: 11px; line-height: 1.5; margin: 0;
  }
  .masthead { border-bottom: 2px solid #B39359; padding-bottom: 8px; margin-bottom: 12px; }
  .masthead h1 { font-size: 15px; margin: 0 0 4px; color: #0F3A45; }
  .masthead .meta { color: #485B61; font-size: 10px; }
  .section-title { font-size: 12px; font-weight: 700; margin: 14px 0 6px; color: #0F3A45; }
  table { width: 100%; border-collapse: collapse; }
  th, td { border: 1px solid #d8dde0; padding: 4px 6px; text-align: left; }
  thead { display: table-header-group; }
  thead th { background: #1B365D; color: #fff; font-weight: 600; }
  .pending { display: inline-block; background: #FEF7E0; color: #B06000; border: 1px solid #B06000; border-radius: 3px; padding: 0 4px; font-size: 9px; }
  .sum-row td { font-weight: 700; }
  .total-row td { background: #1B365D; color: #fff; font-weight: 700; font-size: 13px; }
  .ddi-box { border-left: 4px solid; border-radius: 4px; padding: 8px 10px; margin-bottom: 8px; }
  .ddi-title { font-weight: 700; margin-bottom: 2px; }
  .ddi-summary { color: #122126; }
  .ddi-sku { color: #485B61; font-size: 10px; margin-top: 2px; }
  .ddi-alt { color: #0F5C4A; font-size: 10px; margin-top: 2px; }
  .ack-box { border: 1.5px solid #C5221F; border-radius: 4px; padding: 8px 10px; margin-top: 8px; background: #FCE8E6; }
  .ack-text { font-weight: 700; }
  .ack-meta { color: #485B61; font-size: 10px; margin-top: 2px; }
  .footer { margin-top: 16px; padding-top: 8px; border-top: 1px solid #d8dde0; color: #708288; font-size: 9px; }
</style>
</head>
<body>
  <div class="masthead">
    <h1>${esc(snap.coBrandTitle)}</h1>
    <div class="meta">下单参考号：${esc(snap.orderRefNo)} ｜ 生成时间：${esc(snap.generatedAtUtc8)} ｜ 官方电话：${esc(snap.officialContactPhone)}</div>
  </div>

  <div class="section-title">产品明细</div>
  <table>
    <thead><tr><th>SKU</th><th>中国通用名</th><th>产品名称</th><th>注册号</th><th>规格</th><th>疗程</th><th>数量</th><th>单价</th><th>小计</th><th>状态</th></tr></thead>
    <tbody>
      ${rows(itemsByType.RX)}
      ${rows(itemsByType.SUP)}
      ${rows(itemsByType.DEV)}
    </tbody>
  </table>

  <div class="section-title">费用汇总</div>
  <table>
    <tbody>
      <tr><td>产品小计</td><td style="text-align:right">¥${p.productSubtotalCny.toFixed(2)}</td></tr>
      <tr><td>香港医生诊金（${p.consultationFeeReason}）</td><td style="text-align:right">¥${p.consultationFeeCny.toFixed(2)}</td></tr>
      <tr><td>跨境物流费（${p.shippingFeeReason}）</td><td style="text-align:right">¥${p.shippingFeeCny.toFixed(2)}</td></tr>
      <tr class="total-row"><td>应付总计</td><td style="text-align:right">¥${p.grandTotalCny.toFixed(2)}</td></tr>
    </tbody>
  </table>

  <div class="section-title">尽职专业警告与知情确认</div>
  ${ddiBoxes || '<div style="color:#485B61">无冲突。</div>'}
  ${ackSection}

  <div class="footer">
    本文件为香港持牌医生/药剂师正式审核前之选包下单确认单，不构成处方或诊疗结论。
    合作机构仅提供渠道转介与客户服务，不参与临床诊断、处方开立或药事审核。
  </div>
</body>
</html>`
}
