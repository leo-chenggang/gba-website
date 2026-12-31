'use client'

import { useMemo, useState } from 'react'

// B 端专属定制权益包配置器（对齐设计方案 P2 / §5.3）
// 支持 30 款备选膳食补充剂替换，一键切换更契合机构风控偏好的安全组合

export type CustomSku = {
  id: number
  code: string
  dosage: string | null
  period: string
  tier: string
  supplement: string | null
  hasEr1: boolean
  price: number
  family: { hkBrandName: string; genericName: string }
}

// 30 款备选膳食补充剂池（xmm-014 第四章）
const pool = [
  { name: 'iSDG 辅酶Q10软胶囊', comp: '辅酶 Q10', price: 253, tag: '他汀伴侣 · 首选替代' },
  { name: 'iSDG 共晶辅酶Q10', comp: '共晶 Q10（高吸收）', price: 449, tag: '他汀伴侣' },
  { name: 'iSDG EPA+纳豆+DHA', comp: 'Omega-3 / 三高', price: 279, tag: '心血管' },
  { name: 'iSDG 新版磷虾油', comp: '磷虾油 Omega-3', price: 208, tag: '心血管' },
  { name: 'iSDG 纳豆生活(美国2000FU)', comp: '纳豆激酶', price: 256, tag: '微循环' },
  { name: 'Heptral 喜维肝 200mg', comp: '腺苷蛋氨酸 / 护肝', price: 450, tag: '雅培 · 护肝' },
  { name: 'Heptral 喜维肝 400mg', comp: '腺苷蛋氨酸 / 护肝', price: 670, tag: '雅培 · 护肝' },
  { name: 'iSDG 叶黄素蓝莓', comp: '叶黄素 / 护眼', price: 78, tag: '护眼' },
  { name: 'iSDG 槲皮素胶囊', comp: '槲皮素 / 抗氧化', price: 148, tag: '抗氧化' },
  { name: 'iSDG 持续吸收型维B', comp: '复合 B 族', price: 108, tag: '维生素' },
  { name: 'iSDG 维B12口服液', comp: '维生素 B12', price: 33.8, tag: '维生素' },
  { name: 'iSDG 咀嚼钙片(橙/草莓)', comp: '钙', price: 59, tag: '骨骼' },
  { name: 'iSDG 新版氨糖MSM', comp: '氨糖 / MSM', price: 103, tag: '关节' },
  { name: 'iSDG 氨糖硫酸软骨素', comp: '氨糖 / 软骨素', price: 103, tag: '关节' },
  { name: '欧力喜乐发酵氨糖片', comp: '发酵氨糖', price: 268, tag: '关节 · 900 粒' },
  { name: 'iSDG 牡蛎提取物PRO', comp: '锌 / 牛磺酸', price: 178, tag: '营养' },
  { name: 'iSDG 薏仁精华', comp: '薏仁 / 祛湿', price: 76, tag: '养颜' },
  { name: 'iSDG 薏仁精华硬胶囊', comp: '薏仁', price: 76, tag: '养颜' },
  { name: 'iSDG 新版Smart草木犀', comp: '草木犀 / 微循环', price: 118, tag: '微循环' },
  { name: 'iSDG 雪白粒', comp: '美白抗氧化', price: 158, tag: '养颜' },
  { name: 'iSDG 悠护胶囊', comp: '女性健康', price: 308, tag: '女性' },
  { name: 'iSDG 甜蜜习惯Diet', comp: '抗糖', price: 118, tag: '控糖' },
  { name: 'iSDG 甜蜜暴击', comp: '抗糖升级', price: 128, tag: '控糖' },
  { name: 'iSDG 232Diet酵素', comp: '复合酵素', price: 148, tag: '体重' },
  { name: 'iSDG 232爽快酵素', comp: '复合酵素', price: 138, tag: '体重' },
  { name: 'iSDG 232夜间Diet酵素', comp: '复合酵素 / 体重', price: 110, tag: '体重' },
  { name: 'iSDG Diet黄金酵素', comp: '强化酵素', price: 148, tag: '体重' },
  { name: 'ORIHIRO Diet植物茶', comp: '草本茶 / 轻体', price: 54, tag: '轻体' },
  { name: 'iSDG 活性炭', comp: '食用活性炭', price: 158, tag: '清洁' },
]

// 高危补充剂 → 安全替代建议（xmm-015 核验结论）
const riskMap: Record<string, { risk: string; suggest: string; suggestPrice: number }> = {
  'Enerlab超心力胶囊': { risk: '含红曲（莫纳可林K=洛伐他汀），与他汀联用有重复用药风险', suggest: 'iSDG 辅酶Q10软胶囊', suggestPrice: 253 },
  'Activitae山楂果': { risk: '与利伐沙班存在中度出血相互作用', suggest: 'iSDG 叶黄素蓝莓', suggestPrice: 78 },
  'iSDG纳豆生活4000FU': { risk: '合并抗栓/抗血小板时叠加出血风险', suggest: 'iSDG EPA+纳豆+DHA', suggestPrice: 279 },
}

const tierLabel: Record<string, string> = {
  '基础': '基础包', '基础+': '基础+包', '科技': '科技包', '科技+': '科技+包',
  '升级': '升级包', '升级+': '升级+包', '升级科技+': '升级科技+包',
}

export default function B2bCustomizer({ skus }: { skus: CustomSku[] }) {
  const [selectedId, setSelectedId] = useState<number | ''>('')
  const [customSupp, setCustomSupp] = useState('')

  // 只展示含膳食补充剂的 SKU（可定制替换）
  const customable = useMemo(() => skus.filter((s) => s.supplement && /红曲|纳豆|山楂果/.test(s.supplement)), [skus])

  const selected = customable.find((s) => s.id === Number(selectedId))
  const suppKey = selected?.supplement?.split('×')[0]?.trim() || ''
  const risk = selected ? (riskMap[suppKey] || null) : null

  // 推荐替代（命中高危时）
  const suggested = risk ? pool.find((p) => p.name === risk.suggest) : null

  const reset = () => { setSelectedId(''); setCustomSupp('') }

  return (
    <div className="bg-white border border-gray-100 rounded-2xl p-6">
      <div className="flex items-center gap-2 mb-1">
        <span className="text-xl">🧬</span>
        <h3 className="text-lg font-extrabold text-clinical-navy">B 端定制权益包配置器</h3>
      </div>
      <p className="text-sm text-gray-500 mb-5">识别含红曲 / 山楂果 / 纳豆的高危组合，支持从 30 款备选膳食补充剂池一键替换为更契合机构风控偏好的安全组合。</p>

      {/* 第一步：选择含补充剂的 SKU */}
      <div className="mb-4">
        <label className="block text-xs font-medium text-gray-600 mb-1">① 选择需定制的权益包（含膳食补充剂）</label>
        <select value={selectedId} onChange={(e) => { setSelectedId(Number(e.target.value)); setCustomSupp('') }} className="w-full px-3 py-2.5 border border-gray-200 rounded-lg text-sm bg-white">
          <option value="">选择权益包（{customable.length} 款可定制）</option>
          {customable.map((s) => (
            <option key={s.id} value={s.id}>
              {s.family.hkBrandName} · {tierLabel[s.tier]}{s.dosage ? ' ' + s.dosage : ''} · {s.period} · RMB {s.price.toLocaleString()}
            </option>
          ))}
        </select>
      </div>

      {/* 高危识别 */}
      {selected && risk && (
        <div className="bg-[#FDECEA] border border-status-danger/20 rounded-xl p-4 mb-4">
          <p className="text-sm font-bold text-status-danger mb-1">⚠ 检测到高危组合</p>
          <p className="text-sm text-status-danger leading-relaxed">{risk.risk}</p>
          {suggested && (
            <div className="mt-3 flex items-center gap-2 flex-wrap">
              <span className="text-sm text-gray-600">安全替代建议：</span>
              <button
                onClick={() => setCustomSupp(suggested.name)}
                className="px-3 py-1.5 bg-clinical-teal text-white text-xs font-bold rounded-lg hover:bg-[#0b6362] transition-colors"
              >
                一键替换为 {suggested.name}
              </button>
            </div>
          )}
        </div>
      )}

      {/* 第二步：备选池 */}
      {selected && (
        <div className="mb-4">
          <label className="block text-xs font-medium text-gray-600 mb-2">② 从 30 款备选池选择膳食补充剂（或保持原组合）</label>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2 max-h-56 overflow-y-auto">
            <button
              onClick={() => setCustomSupp('')}
              className={`text-left px-3 py-2 rounded-lg border text-xs transition-colors ${customSupp === '' ? 'border-clinical-teal bg-clinical-teal/5 ring-2 ring-clinical-teal/20' : 'border-gray-200 hover:border-clinical-teal'}`}
            >
              <span className="font-semibold text-clinical-navy">保持原组合</span>
              <span className="block text-gray-400">{selected.supplement}</span>
            </button>
            {pool.map((p) => (
              <button
                key={p.name}
                onClick={() => setCustomSupp(p.name)}
                className={`text-left px-3 py-2 rounded-lg border text-xs transition-colors ${customSupp === p.name ? 'border-clinical-teal bg-clinical-teal/5 ring-2 ring-clinical-teal/20' : 'border-gray-200 hover:border-clinical-teal'}`}
              >
                <span className="font-semibold text-clinical-navy block">{p.name}</span>
                <span className="text-gray-400">{p.comp} · ¥{p.price}</span>
                {p.tag && <span className="text-[10px] text-clinical-teal font-semibold">{p.tag}</span>}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* 定制方案预览 */}
      {selected && (
        <div className="bg-[#F6F8FA] rounded-xl p-5 border border-gray-100">
          <p className="text-xs font-bold text-clinical-navy uppercase tracking-wide mb-3">定制方案预览</p>
          <div className="space-y-2 text-sm">
            <div className="flex justify-between">
              <span className="text-gray-500">核心药品</span>
              <span className="text-gray-800 font-medium">{selected.family.hkBrandName} · {selected.family.genericName}{selected.dosage ? ' ' + selected.dosage : ''}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-500">周期 / 层级</span>
              <span className="text-gray-800 font-medium">{selected.period} · {tierLabel[selected.tier]}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-500">膳食补充剂</span>
              <span className={`font-medium ${customSupp === '' ? 'text-gray-800' : 'text-clinical-teal'}`}>
                {customSupp === '' ? selected.supplement : customSupp}
                {customSupp !== '' && <span className="text-xs text-gray-400">（已替换）</span>}
              </span>
            </div>
            {selected.hasEr1 && (
              <div className="flex justify-between">
                <span className="text-gray-500">乐普 ER1 心口贴</span>
                <span className="text-gray-800 font-medium">24h 动态心电 × 1</span>
              </div>
            )}
            <div className="border-t border-gray-200 pt-3 flex items-baseline justify-between">
              <span className="text-gray-700 font-semibold">定制方案售价</span>
              <span className="text-xl font-extrabold text-clinical-navy tabular-nums">RMB {selected.price.toLocaleString()}</span>
            </div>
            <p className="text-xs text-gray-400">定制替换仅调整膳食补充剂品类，零售指导价以商务合同最终核价为准；不含任何内部结算或分成条款。</p>
          </div>
          <div className="flex gap-2 mt-4">
            <button onClick={reset} className="px-4 py-2 text-sm font-semibold border border-gray-200 text-gray-600 rounded-lg hover:bg-gray-50 transition-colors">重置</button>
            <a href="/contact" className="px-5 py-2 text-sm font-bold bg-clinical-navy text-white rounded-lg hover:bg-[#123a66] transition-colors">提交定制需求 →</a>
          </div>
        </div>
      )}
    </div>
  )
}
