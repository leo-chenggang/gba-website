'use client'

import { useMemo, useState } from 'react'
import Link from 'next/link'

export type B2bSku = {
  id: number
  code: string
  dosage: string | null
  period: string
  tier: string
  drugCount: string | null
  supplement: string | null
  otc: string | null
  hasEr1: boolean
  price: number
  b2bTag: string | null
  customCoverUrl: string | null
  imageDisplayMode: string | null
  family: {
    slug: string
    hkBrandName: string
    genericName: string
    mainlandBrand: string | null
    diseaseCategory: string
    isOriginator: boolean
    regNos: string | null
    imageUrl: string | null
    dosageForm: string | null
    legalClass: string | null
  }
}

const tierLabel: Record<string, string> = {
  '基础': '基础包', '基础+': '基础+包', '科技': '科技包', '科技+': '科技+包',
  '升级': '升级包', '升级+': '升级+包', '升级科技+': '升级科技+包',
}

const priceBands = [
  { label: '399–1,699 获客', min: 0, max: 1699 },
  { label: '2,199–4,599 增值', min: 2199, max: 4599 },
  { label: '4,999–15,299 高净值', min: 4999, max: 999999 },
]

// B 端 57 款 SKU 多维筛选表 + 方案篮导出（对齐设计方案 §5.2）
export default function SkuFilterTable({ skus }: { skus: B2bSku[] }) {
  const [disease, setDisease] = useState('')
  const [period, setPeriod] = useState('')
  const [attr, setAttr] = useState('')
  const [hasEr1, setHasEr1] = useState('')
  const [band, setBand] = useState('')
  const [basket, setBasket] = useState<B2bSku[]>([])
  const [exporting, setExporting] = useState(false)

  const diseaseOptions = useMemo(() => Array.from(new Set(skus.map((s) => s.family.diseaseCategory))), [skus])
  const periodOptions = useMemo(() => Array.from(new Set(skus.map((s) => s.period))), [skus])

  const filtered = useMemo(() => {
    return skus.filter((s) => {
      if (disease && s.family.diseaseCategory !== disease) return false
      if (period && s.period !== period) return false
      if (attr === 'originator' && !s.family.isOriginator) return false
      if (attr === 'generic' && s.family.isOriginator) return false
      if (hasEr1 === 'yes' && !s.hasEr1) return false
      if (hasEr1 === 'no' && s.hasEr1) return false
      if (band !== '') {
        const b = priceBands[Number(band)]
        if (s.price < b.min || s.price > b.max) return false
      }
      return true
    })
  }, [skus, disease, period, attr, hasEr1, band])

  const reset = () => { setDisease(''); setPeriod(''); setAttr(''); setHasEr1(''); setBand('') }

  const toggleBasket = (s: B2bSku) => {
    setBasket((prev) => (prev.some((x) => x.id === s.id) ? prev.filter((x) => x.id !== s.id) : [...prev, s]))
  }
  const inBasket = (id: number) => basket.some((x) => x.id === id)
  const basketTotal = basket.reduce((n, s) => n + s.price, 0)
  const clearBasket = () => setBasket([])

  const supportText = (s: B2bSku) => [s.supplement, s.otc, s.hasEr1 ? '乐普 ER1 心口贴' : null].filter(Boolean).join(' + ') || '—'
  const thumbUrl = (s: B2bSku) => s.customCoverUrl || s.family.imageUrl || null
  const items = (s: B2bSku) => [
    { name: s.family.hkBrandName, reg: s.family.regNos, img: s.family.imageUrl, cat: 'Rx 处方药' },
    ...(s.hasEr1 ? [{ name: '乐普 ER1 心口贴', reg: '粤械注准 20202071404', img: null, cat: '器械' }] : []),
    ...(s.supplement ? [{ name: s.supplement, reg: null, img: null, cat: '膳食补充剂' }] : []),
    ...(s.otc ? [{ name: s.otc, reg: 'HK-68716', img: null, cat: '港版 OTC' }] : []),
  ]

  // 缩略图 → base64（导出内嵌）
  const fetchImageBase64 = async (url: string): Promise<{ base64: string; extension: 'png' | 'jpeg' } | null> => {
    try {
      const res = await fetch(url, { mode: 'cors' })
      if (!res.ok) return null
      const blob = await res.blob()
      const extension = blob.type.includes('png') ? 'png' : 'jpeg'
      const base64 = await new Promise<string>((resolve, reject) => {
        const r = new FileReader()
        r.onload = () => resolve((r.result as string).split(',')[1])
        r.onerror = () => reject(new Error('read failed'))
        r.readAsDataURL(blob)
      })
      return { base64, extension }
    } catch { return null }
  }

  // 导出 Excel（exceljs，MIT）
  const exportExcel = async () => {
    if (basket.length === 0) { alert('方案篮为空，请先勾选权益包'); return }
    setExporting(true)
    try {
      const ExcelJS = (await import('exceljs')).default
      const wb = new ExcelJS.Workbook()
      wb.creator = '港壹医 · 大湾区生命科技'
      wb.created = new Date()
      const ws = wb.addWorksheet('权益包方案篮')
      ws.columns = [
        { header: '缩略图', key: 'thumb', width: 10 },
        { header: '序号', key: 'no', width: 6 },
        { header: '权益包名称', key: 'name', width: 30 },
        { header: '病症', key: 'disease', width: 14 },
        { header: '核心药品（港版·内地名）', key: 'drug', width: 26 },
        { header: '属性', key: 'attr', width: 12 },
        { header: '香港注册号', key: 'reg', width: 24 },
        { header: '周期', key: 'period', width: 8 },
        { header: '配套支持', key: 'support', width: 34 },
        { header: '零售价(RMB)', key: 'price', width: 14 },
      ]
      ws.getRow(1).font = { bold: true, color: { argb: 'FFFFFFFF' } }
      ws.getRow(1).fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FF0F2D52' } }
      for (let i = 0; i < basket.length; i++) {
        const s = basket[i]
        const row = ws.addRow({
          thumb: '',
          no: i + 1,
          name: `${s.family.hkBrandName} · ${tierLabel[s.tier]}${s.dosage ? ' ' + s.dosage : ''}`,
          disease: s.family.diseaseCategory,
          drug: `${s.family.genericName}${s.family.mainlandBrand ? '（' + s.family.mainlandBrand + '）' : ''}`,
          attr: s.family.isOriginator ? '跨国原研药' : '国际品牌仿制药',
          reg: s.family.regNos || '',
          period: s.period,
          support: supportText(s),
          price: s.price,
        })
        row.height = 42
        const imgUrl = s.customCoverUrl || s.family.imageUrl
        if (imgUrl) {
          const img = await fetchImageBase64(imgUrl)
          if (img) {
            try {
              const imageId = wb.addImage({ base64: img.base64, extension: img.extension })
              ws.addImage(imageId, { tl: { col: 0.15, row: i + 1 + 0.15 }, ext: { width: 34, height: 34 } })
            } catch {}
          }
        }
      }
      const totalRow = ws.addRow({ no: '', name: '合计', drug: '', attr: '', price: basketTotal })
      totalRow.font = { bold: true }
      const buf = await wb.xlsx.writeBuffer()
      const blob = new Blob([buf], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' })
      const url = URL.createObjectURL(blob)
      const a = document.createElement('a')
      a.href = url
      a.download = `港壹医权益包立项清单_${new Date().toISOString().slice(0, 10)}.xlsx`
      a.click()
      URL.revokeObjectURL(url)
    } catch (e) {
      alert('导出失败：' + String(e))
    } finally {
      setExporting(false)
    }
  }

  // 导出 PDF（新窗口打印视图）
  const exportPdf = () => {
    if (basket.length === 0) { alert('方案篮为空，请先勾选权益包'); return }
    const w = window.open('', '_blank', 'width=960,height=720')
    if (!w) { alert('请允许弹出窗口以导出 PDF'); return }
    const rows = basket.map((s, i) => `
      <tr>
        <td>${i + 1}</td>
        <td style="text-align:center">${(s.customCoverUrl || s.family.imageUrl) ? `<img src="${s.customCoverUrl || s.family.imageUrl}" style="width:34px;height:34px;object-fit:contain" />` : '—'}</td>
        <td>${s.family.hkBrandName} · ${tierLabel[s.tier]}${s.dosage ? ' ' + s.dosage : ''}</td>
        <td>${s.family.diseaseCategory}</td>
        <td>${s.family.genericName}${s.family.mainlandBrand ? '（' + s.family.mainlandBrand + '）' : ''}</td>
        <td>${s.family.isOriginator ? '跨国原研药' : '品牌仿制药'}</td>
        <td>${s.family.regNos || '—'}</td>
        <td>${s.period}</td>
        <td>${supportText(s)}</td>
        <td style="text-align:right">${s.price.toLocaleString()}</td>
      </tr>`).join('')
    w.document.write(`<!DOCTYPE html><html lang="zh-HK"><head><meta charset="utf-8"/><title>港壹医权益包立项清单</title>
      <style>
        body{font-family:'PingFang SC','Microsoft YaHei',sans-serif;padding:32px;color:#1a1a2e}
        h1{font-size:22px;margin-bottom:4px} .sub{color:#666;font-size:13px;margin-bottom:20px}
        table{width:100%;border-collapse:collapse;font-size:12px}
        th,td{border:1px solid #ddd;padding:8px 10px;text-align:left}
        th{background:var(--clinical-navy);color:#fff} td.num{text-align:right}
        .total{margin-top:16px;text-align:right;font-size:15px;font-weight:bold}
        .foot{margin-top:24px;color:#999;font-size:11px}
      </style></head><body>
      <h1>港壹医 · 大湾区生命科技</h1>
      <div class="sub">慢病权益包机构采购立项清单 · 生成日期 ${new Date().toLocaleDateString('zh-HK')} · 共 ${basket.length} 款</div>
      <table><thead><tr><th>序号</th><th>缩略图</th><th>权益包名称</th><th>病症</th><th>核心药品</th><th>属性</th><th>香港注册号</th><th>周期</th><th>配套支持</th><th class="num">零售价(RMB)</th></tr></thead>
      <tbody>${rows}</tbody></table>
      <div class="total">合计：RMB ${basketTotal.toLocaleString()}</div>
      <div class="foot">本清单为机构选品立项参考，不含任何内部结算或分成条款；实际采购以香港注册医生处方审核及商务合同为准。</div>
      </body></html>`)
    w.document.close()
    w.focus()
    setTimeout(() => w.print(), 300)
  }

  return (
    <div>
      {/* 多维筛选栏 */}
      <div className="bg-white border border-gray-100 rounded-xl p-4 mb-4 flex flex-wrap gap-3 items-center">
        <select value={disease} onChange={(e) => setDisease(e.target.value)} className="text-sm border border-gray-200 rounded-lg px-3 py-2 bg-white">
          <option value="">全部病症</option>
          {diseaseOptions.map((d) => <option key={d} value={d}>{d}</option>)}
        </select>
        <select value={period} onChange={(e) => setPeriod(e.target.value)} className="text-sm border border-gray-200 rounded-lg px-3 py-2 bg-white">
          <option value="">全部周期</option>
          {periodOptions.map((p) => <option key={p} value={p}>{p}</option>)}
        </select>
        <select value={attr} onChange={(e) => setAttr(e.target.value)} className="text-sm border border-gray-200 rounded-lg px-3 py-2 bg-white">
          <option value="">原研/仿制不限</option>
          <option value="originator">跨国原研药</option>
          <option value="generic">国际品牌仿制药</option>
        </select>
        <select value={hasEr1} onChange={(e) => setHasEr1(e.target.value)} className="text-sm border border-gray-200 rounded-lg px-3 py-2 bg-white">
          <option value="">是否含心口贴不限</option>
          <option value="yes">含乐普 ER1 心口贴</option>
          <option value="no">不含心口贴</option>
        </select>
        <select value={band} onChange={(e) => setBand(e.target.value)} className="text-sm border border-gray-200 rounded-lg px-3 py-2 bg-white">
          <option value="">全部价位段</option>
          {priceBands.map((b, i) => <option key={i} value={i}>{b.label}</option>)}
        </select>
        <button onClick={reset} className="text-sm text-clinical-teal font-semibold hover:underline ml-auto">重置筛选</button>
      </div>

      {/* 结果计数 */}
      <p className="text-sm text-gray-500 mb-3">共 <span className="font-bold text-clinical-navy">{filtered.length}</span> 款权益包（全量 57 款）</p>

      {/* 数据表格 */}
      <div className="bg-white border border-gray-100 rounded-xl overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="bg-clinical-navy text-white text-left">
              <th className="px-3 py-3 font-semibold whitespace-nowrap text-center">选</th>
              <th className="px-4 py-3 font-semibold whitespace-nowrap">权益包名称</th>
              <th className="px-4 py-3 font-semibold whitespace-nowrap">病症</th>
              <th className="px-4 py-3 font-semibold whitespace-nowrap">核心药品（港版 · 内地名）</th>
              <th className="px-4 py-3 font-semibold whitespace-nowrap">属性</th>
              <th className="px-4 py-3 font-semibold whitespace-nowrap">香港注册号</th>
              <th className="px-4 py-3 font-semibold whitespace-nowrap">周期</th>
              <th className="px-4 py-3 font-semibold whitespace-nowrap">配套支持</th>
              <th className="px-4 py-3 font-semibold whitespace-nowrap text-right">零售价(RMB)</th>
              <th className="px-4 py-3 font-semibold whitespace-nowrap text-right">操作</th>
            </tr>
          </thead>
          <tbody>
            {filtered.map((s, i) => (
              <tr key={s.id} className={`border-t border-gray-100 ${inBasket(s.id) ? 'bg-clinical-teal/5' : i % 2 === 0 ? 'bg-white' : 'bg-[#F6F8FA]'}`}>
                <td className="px-3 py-3 text-center">
                  <input type="checkbox" checked={inBasket(s.id)} onChange={() => toggleBasket(s)} className="w-4 h-4 accent-clinical-teal cursor-pointer" />
                </td>
                <td className="px-4 py-3 font-semibold text-clinical-navy whitespace-nowrap">
                  <div className="flex items-center gap-2.5">
                    {/* 48×48 复合缩略图 + Hover 320px 预览卡 */}
                    <div className="relative group shrink-0">
                      <div className="w-12 h-12 rounded-lg overflow-hidden bg-white border border-gray-200">
                        {thumbUrl(s) ? (
                          <img src={thumbUrl(s)!} alt={s.family.hkBrandName} className="w-full h-full object-contain" />
                        ) : (
                          <div className="w-full h-full flex flex-col items-center justify-center bg-[#F6F8FA]">
                            <span className="text-[9px] text-gray-400 font-bold">实盒</span>
                            <span className="text-[8px] text-gray-300">更新中</span>
                          </div>
                        )}
                      </div>
                      {/* Hover 预览卡 */}
                      <div className="absolute left-0 top-full mt-1 z-30 w-80 bg-white rounded-xl shadow-2xl border border-gray-200 p-4 opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-opacity pointer-events-none">
                        <p className="text-xs font-bold text-clinical-navy mb-3">{s.family.hkBrandName} · {tierLabel[s.tier]}{s.dosage ? ' ' + s.dosage : ''}</p>
                        <div className="space-y-2">
                          {items(s).map((it, i) => (
                            <div key={i} className="flex items-center gap-2.5">
                              <div className="w-10 h-10 rounded-lg overflow-hidden bg-white border border-gray-100 shrink-0">
                                {it.img ? (
                                  <img src={it.img} alt={it.name} className="w-full h-full object-contain" />
                                ) : (
                                  <div className="w-full h-full flex items-center justify-center bg-[#F6F8FA] text-[8px] text-gray-400">{it.cat.slice(0, 2)}</div>
                                )}
                              </div>
                              <div className="min-w-0">
                                <p className="text-xs font-semibold text-clinical-navy truncate">{it.name}</p>
                                <p className="text-[10px] text-gray-400 font-mono truncate">{it.reg || it.cat}</p>
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>
                    </div>
                    <span>
                      {s.family.hkBrandName} · {tierLabel[s.tier]}
                      {s.dosage && <span className="text-gray-400 font-normal ml-1 tabular-nums">{s.dosage}</span>}
                    </span>
                  </div>
                </td>
                <td className="px-4 py-3 text-gray-600 whitespace-nowrap">{s.family.diseaseCategory}</td>
                <td className="px-4 py-3 text-gray-600">
                  {s.family.genericName}
                  {s.family.mainlandBrand && <span className="text-gray-400 text-xs ml-1">（{s.family.mainlandBrand}）</span>}
                </td>
                <td className="px-4 py-3 whitespace-nowrap">
                  <span className={`text-[10px] font-bold px-2 py-0.5 rounded ${s.family.isOriginator ? 'bg-clinical-teal text-white' : 'border border-clinical-navy text-clinical-navy'}`}>
                    {s.family.isOriginator ? '原研' : '品牌仿制'}
                  </span>
                </td>
                <td className="px-4 py-3 text-gray-500 whitespace-nowrap tabular-nums">{s.family.regNos}</td>
                <td className="px-4 py-3 text-gray-600 whitespace-nowrap">{s.period}</td>
                <td className="px-4 py-3 text-gray-600 text-xs max-w-[180px]">{supportText(s)}</td>
                <td className="px-4 py-3 text-right font-extrabold text-clinical-teal whitespace-nowrap tabular-nums">{s.price.toLocaleString()}</td>
                <td className="px-4 py-3 text-right whitespace-nowrap">
                  <Link href={`/rights/${s.family.slug}`} className="text-xs font-semibold text-status-info hover:underline">医学档案</Link>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* 方案篮固定栏 */}
      <div className="sticky bottom-4 mt-6">
        <div className="bg-clinical-navy text-white rounded-2xl shadow-2xl px-5 py-4 flex flex-wrap items-center gap-4">
          <div className="flex items-center gap-2">
            <span className="text-xl">🧺</span>
            <div>
              <p className="text-sm font-bold">方案篮 · {basket.length} 款</p>
              <p className="text-xs text-white/60">合计 RMB {basketTotal.toLocaleString()}</p>
            </div>
          </div>
          <div className="flex gap-2 ml-auto">
            <button onClick={clearBasket} disabled={basket.length === 0} className="px-4 py-2 text-sm font-semibold border border-white/30 rounded-lg hover:bg-white/10 transition-colors disabled:opacity-40">清空</button>
            <button onClick={exportPdf} disabled={basket.length === 0} className="px-4 py-2 text-sm font-semibold bg-white/10 border border-white/30 rounded-lg hover:bg-white/20 transition-colors disabled:opacity-40">导出 PDF</button>
            <button onClick={exportExcel} disabled={basket.length === 0 || exporting} className="px-5 py-2 text-sm font-bold bg-clinical-teal rounded-lg hover:bg-[#0b6362] transition-colors disabled:opacity-60">
              {exporting ? '导出中...' : '导出 Excel 立项清单'}
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}
