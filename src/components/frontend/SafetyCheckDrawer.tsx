'use client'

import { useMemo, useState } from 'react'

// 5 项智能用药安全自测（对齐设计方案 §4.2 模块 E：Clinical Safety Guardrail）
// 动态触发：仅展示与当前所选 SKU 相关的题目，30 秒内完成

export type SafetyCheckProps = {
  slug: string
  tier: string
  supplement?: string | null
  onClose: () => void
  onPass: () => void
}

type CheckItem = {
  id: string
  title: string
  question: string
  options: { label: string; action: 'block' | 'warn' | 'review' | 'pass' }[]
  note: string
}

// 5 项静态定义（trigger 决定是否触发）
const ALL_CHECKS: (CheckItem & { triggers: string[]; needSupplement?: boolean })[] = [
  {
    id: 'pregnancy',
    triggers: ['olmetec', 'exforge'],
    title: '妊娠筛查',
    question: '您是否为育龄女性，近期是否妊娠或有备孕计划？',
    options: [
      { label: '是（妊娠或备孕中）', action: 'block' },
      { label: '否', action: 'pass' },
      { label: '不确定', action: 'review' },
    ],
    note: 'ARB 类降压药存在 FDA 胎儿毒性，妊娠期禁用。请联系医生更换为孕期安全的降压方案。',
  },
  {
    id: 'kidney',
    triggers: ['glucophage', 'rivacryst'],
    title: '肾功能筛查',
    question: '近期体检肾功能（eGFR / CrCl）是否低于安全阈值或未知？',
    options: [
      { label: '是（肾功能偏低）', action: 'review' },
      { label: '否（肾功能正常）', action: 'pass' },
      { label: '未知 / 未查', action: 'review' },
    ],
    note: '已标记「审方重点核查肾功能」，请上传近期化验单供香港医生评估用药剂量。',
  },
  {
    id: 'omeprazole',
    triggers: ['plavix'],
    title: '胃药联用筛查',
    question: '当前是否同时服用奥美拉唑或埃索美拉唑等胃药？',
    options: [
      { label: '是', action: 'warn' },
      { label: '否', action: 'pass' },
    ],
    note: '奥美拉唑/埃索美拉唑抑制 CYP2C19，会降低氯吡格雷抗血小板疗效。请提示医生评估换用泮托拉唑。',
  },
  {
    id: 'cv-history',
    triggers: ['febuxostat'],
    title: '心血管病史筛查',
    question: '是否有心肌梗死、脑卒中或不稳定心绞痛病史？是否为首次降尿酸治疗？',
    options: [
      { label: '有心血管病史 / 首次治疗', action: 'review' },
      { label: '均无', action: 'pass' },
    ],
    note: '已标记「心血管病史及 40mg 起始剂量评估」，同步推送审方医生。',
  },
  {
    id: 'anticoagulant',
    triggers: ['crestor', 'lipitor', 'rivacryst'],
    needSupplement: true,
    title: '红曲 / 抗凝联用筛查',
    question: '是否正在联用含红曲产品，或同时服用其他抗凝 / 抗血小板药？',
    options: [
      { label: '是（联用红曲 / 抗凝 / 抗血小板）', action: 'block' },
      { label: '否', action: 'pass' },
    ],
    note: '检测到重复他汀 / 叠加出血高危风险。建议由药师复核，或一键切换为「纯药升级包 / 单纯辅酶 Q10 备选配置」。',
  },
]

export default function SafetyCheckDrawer({ slug, tier, supplement, onClose, onPass }: SafetyCheckProps) {
  // 过滤当前 SKU 触发的题目
  const checks = useMemo(() => {
    const hasSupplement = /红曲|纳豆|山楂果/.test(supplement || '')
    const isUpgradePlus = tier.includes('升级+') || tier.includes('升级科技')
    return ALL_CHECKS.filter((c) => {
      if (!c.triggers.includes(slug)) return false
      // 第 5 项（红曲/抗凝）只在含补充剂且为升级+层级时触发
      if (c.needSupplement) return hasSupplement && isUpgradePlus
      return true
    })
  }, [slug, tier, supplement])

  const [idx, setIdx] = useState(0)
  const [results, setResults] = useState<{ id: string; action: string; note: string }[]>([])
  const [done, setDone] = useState(false)

  const current = checks[idx]
  const passed = results.filter((r) => r.action === 'pass' || r.action === 'review' || r.action === 'warn').length
  const blocked = results.find((r) => r.action === 'block')

  const answer = (action: string) => {
    const note = current.note
    const next = [...results, { id: current.id, action, note }]
    setResults(next)
    if (idx + 1 < checks.length) {
      setIdx(idx + 1)
    } else {
      setDone(true)
    }
  }

  const allPass = done && !results.some((r) => r.action === 'block')

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/50" onClick={onClose} />
      <div className="relative bg-white rounded-2xl shadow-2xl w-full max-w-lg max-h-[85vh] overflow-y-auto">
        {/* 头 */}
        <div className="px-6 pt-6 pb-4 border-b border-gray-100 flex items-center justify-between">
          <div>
            <p className="text-xs font-bold tracking-[2px] text-clinical-teal uppercase">Clinical Safety Guardrail</p>
            <h3 className="text-lg font-bold text-clinical-navy mt-1">30 秒智能用药安全自测</h3>
          </div>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-600 text-2xl leading-none">×</button>
        </div>

        {/* 进度 */}
        {!done && (
          <div className="px-6 pt-4">
            <div className="flex items-center justify-between text-xs text-gray-500 mb-2">
              <span>第 {idx + 1} / {checks.length} 题</span>
              <span>仅需 30 秒</span>
            </div>
            <div className="h-1.5 bg-gray-100 rounded-full overflow-hidden">
              <div className="h-full bg-clinical-teal transition-all" style={{ width: `${((idx) / Math.max(checks.length, 1)) * 100}%` }} />
            </div>
          </div>
        )}

        <div className="px-6 py-5">
          {checks.length === 0 ? (
            <div className="text-center py-8">
              <p className="text-3xl mb-3">✅</p>
              <p className="text-gray-700 font-medium">该药品无需额外安全筛查</p>
              <p className="text-sm text-gray-500 mt-1">可直接进入预约申领流程。</p>
            </div>
          ) : done ? (
            allPass ? (
              <div className="text-center py-8">
                <p className="text-3xl mb-3">✅</p>
                <p className="text-gray-800 font-semibold">安全自测完成</p>
                <p className="text-sm text-gray-500 mt-1">未命中高危禁忌，可进入预约香港处方申领。</p>
                {results.some((r) => r.action === 'review' || r.action === 'warn') && (
                  <div className="mt-4 bg-[#FEF3C7] border border-status-warn/20 rounded-xl p-4 text-left">
                    <p className="text-sm font-semibold text-status-warn mb-1">⚠️ 需医生/药师审方关注</p>
                    {results.filter((r) => r.action === 'review' || r.action === 'warn').map((r) => (
                      <p key={r.id} className="text-xs text-status-warn leading-relaxed mt-1">· {r.note}</p>
                    ))}
                  </div>
                )}
                <button onClick={onPass} className="mt-6 px-8 py-3 bg-clinical-teal text-white font-semibold rounded-xl hover:bg-[#0b6362] transition-colors">
                  继续预约香港处方申领
                </button>
              </div>
            ) : (
              <div className="text-center py-6">
                <p className="text-4xl mb-3">🚨</p>
                <p className="text-gray-800 font-semibold text-lg">检测到高危禁忌</p>
                <div className="mt-4 bg-[#FDECEA] border border-status-danger/20 rounded-xl p-4 text-left">
                  <p className="text-sm font-semibold text-status-danger mb-2">阻断原因</p>
                  {results.filter((r) => r.action === 'block').map((r) => (
                    <p key={r.id} className="text-xs text-status-danger leading-relaxed">{r.note}</p>
                  ))}
                </div>
                <p className="text-sm text-gray-600 mt-4">为保障用药安全，当前组合不可直接申领。请咨询香港医生更换安全方案。</p>
                <div className="flex gap-3 justify-center mt-6">
                  <button onClick={onClose} className="px-6 py-2.5 border border-gray-200 text-gray-600 rounded-xl hover:bg-gray-50 transition-colors">返回查看</button>
                  <a href="/contact" className="px-6 py-2.5 bg-clinical-navy text-white rounded-xl hover:bg-[#123a66] transition-colors">联系医生</a>
                </div>
              </div>
            )
          ) : current && (
            <div>
              <p className="text-sm font-bold text-clinical-navy mb-1">{current.title}</p>
              <p className="text-base text-gray-800 font-medium mb-4">{current.question}</p>
              <div className="space-y-2">
                {current.options.map((opt, i) => (
                  <button
                    key={i}
                    onClick={() => answer(opt.action)}
                    className={`w-full text-left px-4 py-3 rounded-xl border transition-colors text-sm ${
                      opt.action === 'block'
                        ? 'border-status-danger/30 hover:bg-[#FDECEA] hover:border-status-danger/50 text-gray-700'
                        : opt.action === 'warn'
                        ? 'border-status-warn/30 hover:bg-[#FEF3C7] hover:border-status-warn/50 text-gray-700'
                        : 'border-gray-200 hover:bg-gray-50 text-gray-700'
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
              {idx > 0 && (
                <button onClick={() => { setIdx(idx - 1); setResults(results.slice(0, -1)) }} className="mt-3 text-xs text-gray-400 hover:text-gray-600">
                  ← 上一题
                </button>
              )}
            </div>
          )}
        </div>

        {!done && checks.length > 0 && (
          <div className="px-6 pb-5 text-center text-xs text-gray-400">
            安全筛查结果仅供审方参考，不构成诊断；最终以香港注册医生评估为准。
          </div>
        )}
      </div>
    </div>
  )
}
