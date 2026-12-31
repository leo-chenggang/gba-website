'use client'

import { useState } from 'react'

type Step = { step: string; title: string; desc: string }
type ScopeItem = { side: 'can' | 'cannot'; text: string }

const STEPS: { phase: string; items: Step[] }[] = [
  {
    phase: '一、线上诊疗',
    items: [
      { step: '01', title: '实名与预审', desc: '微信实名 + 上传内地病历 + 签署 4 份协议' },
      { step: '02', title: 'AI 初筛复诊资格', desc: '确认复诊资格；首诊或急危重症即时阻断' },
      { step: '03', title: '缴诊金', desc: '内地医院收款（人民币，不经境外账户）' },
    ],
  },
  {
    phase: '二、开方购药',
    items: [
      { step: '04', title: '视频复诊', desc: '双牌照医生接诊（15 分钟，加密留痕）' },
      { step: '05', title: '三单签发', desc: '内地建议书 + 香港处方 + 香港 EHR（≥6年）' },
      { step: '06', title: '待购药确认', desc: '医生锁定药名、剂量与用量上限' },
    ],
  },
  {
    phase: '三、审单寄送',
    items: [
      { step: '07', title: '药师审单', desc: '香港注册药剂师签章（第138章）' },
      { step: '08', title: '一盒一码 · 三证报关', desc: '绑定处方与批次，生成人病药匹配包' },
      { step: '09', title: '京东跨境派送', desc: '行邮完税放行（第48条），5–7 天实名签收' },
    ],
  },
]

const DEFAULT_SCOPE: ScopeItem[] = [
  { side: 'can', text: '常见病 / 慢性病复诊与续方' },
  { side: 'can', text: '指标跟踪与用药咨询' },
  { side: 'can', text: '个人自用药品直邮' },
  { side: 'can', text: '到港检查 / 住院安排协调' },
  { side: 'cannot', text: '首诊与急危重症' },
  { side: 'cannot', text: '替代医院诊疗与手术' },
  { side: 'cannot', text: '代购 / 转售 / 代收转寄' },
  { side: 'cannot', text: '超出评估范围的处方' },
]

export default function ServiceFlowTimeline({ scope }: { scope?: ScopeItem[] | null }) {
  const [phase, setPhase] = useState(0)
  const sc = scope && scope.length > 0 ? scope : DEFAULT_SCOPE
  const can = sc.filter((s) => s.side === 'can')
  const cannot = sc.filter((s) => s.side === 'cannot')

  return (
    <section id="flow" className="py-20 bg-white scroll-mt-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-10">
          <p className="text-sm font-bold tracking-[2px] text-clinical-teal-bright uppercase">服务流程九步全景</p>
          <h2 className="text-2xl md:text-3xl font-extrabold text-brand-navy-deep mt-2">线上复诊 → 凭方购药 → 合规直邮</h2>
        </div>

        {/* 分段 Tab */}
        <div className="flex flex-wrap justify-center gap-2 mb-8">
          {STEPS.map((p, i) => (
            <button
              key={p.phase}
              onClick={() => setPhase(i)}
              className={`px-5 py-2.5 rounded-full text-sm font-bold transition-colors ${
                phase === i ? 'bg-brand-navy-deep text-white' : 'bg-[#F4F9F8] text-brand-navy-deep hover:bg-gray-100'
              }`}
            >
              {p.phase}
            </button>
          ))}
        </div>

        {/* 当前段三步 */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {STEPS[phase].items.map((s) => (
            <div key={s.step} className="relative bg-[#F4F9F8] rounded-2xl p-6 border border-gray-100">
              <div className="w-10 h-10 rounded-full bg-clinical-teal-bright text-white font-bold flex items-center justify-center text-sm">{s.step}</div>
              <h3 className="font-bold text-brand-navy-deep mt-4">{s.title}</h3>
              <p className="text-sm text-gray-600 mt-2 leading-relaxed">{s.desc}</p>
            </div>
          ))}
        </div>

        {/* 服务边界双栏对比 */}
        <div className="mt-14">
          <h3 className="text-center font-bold text-brand-navy-deep mb-6">服务边界 · 我们做什么，不做什么</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5 max-w-4xl mx-auto">
            <div className="bg-[#F0FDF7] border border-clinical-teal-bright/30 rounded-2xl p-6">
              <p className="font-bold text-[#009184] mb-4">✅ 可以做</p>
              <ul className="space-y-2.5">
                {can.map((item) => (
                  <li key={item.text} className="text-sm text-gray-700 flex gap-2 leading-relaxed">
                    <span className="text-clinical-teal-bright font-bold shrink-0">✓</span>{item.text}
                  </li>
                ))}
              </ul>
            </div>
            <div className="bg-[#FEF2F2] border border-[#DC2626]/30 rounded-2xl p-6">
              <p className="font-bold text-[#DC2626] mb-4">⛔ 不做</p>
              <ul className="space-y-2.5">
                {cannot.map((item) => (
                  <li key={item.text} className="text-sm text-gray-700 flex gap-2 leading-relaxed">
                    <span className="text-[#DC2626] font-bold shrink-0">✕</span>{item.text}
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
