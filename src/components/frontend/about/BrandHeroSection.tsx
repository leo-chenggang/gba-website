import type { ReactNode } from 'react'

export type HeroMetric = { label: string; value: string }

const DEFAULT_METRICS: HeroMetric[] = [
  { label: '香港注册药物', value: '约200款' },
  { label: '单次视频复诊', value: '15分钟' },
  { label: '一盒一码可查', value: '全程溯源' },
  { label: '跨境直邮时效', value: '5–7天' },
]

export default function BrandHeroSection({
  title,
  subtitle,
  metrics,
}: {
  title?: string | null
  subtitle?: string | null
  metrics?: HeroMetric[] | null
}) {
  const m = metrics && metrics.length > 0 ? metrics : DEFAULT_METRICS

  return (
    <section className="relative bg-gradient-to-br from-brand-navy-deep via-[#103a63] to-[#144d7c] text-white overflow-hidden">
      {/* 背景光斑 */}
      <div className="absolute right-[-140px] top-[-140px] w-[460px] h-[460px] rounded-full bg-[radial-gradient(circle,rgba(0,168,150,.30),transparent_70%)]" />
      <div className="absolute left-[-100px] bottom-[-100px] w-[360px] h-[360px] rounded-full bg-[radial-gradient(circle,rgba(201,168,76,.20),transparent_70%)]" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 md:py-24 relative">
        <div className="grid md:grid-cols-2 gap-12 items-center">
          {/* 左：主标题 + 副标语 */}
          <div>
            <p className="inline-flex items-center gap-2 text-xs font-bold tracking-[2px] text-[var(--brand-gold)] uppercase bg-white/10 border border-white/15 rounded-full px-4 py-1.5 mb-6">
              <span className="w-1.5 h-1.5 rounded-full bg-clinical-teal-bright" />
              立足香港 · 布局湾区 · 联通世界
            </p>
            <h1 className="text-3xl md:text-5xl font-extrabold leading-tight">
              {title || '把香港医疗资源，合规接到内地'}
            </h1>
            <p className="text-lg text-[#cfe0f2] mt-5 max-w-xl leading-relaxed">
              {subtitle || '线上复诊 → 凭方购药 → 合规直邮 → 到港就医'}
            </p>
            <div className="mt-6 flex flex-wrap gap-2 text-sm">
              {['只做复诊 · 不做首诊', '医药分家 · 药费留港', '人病药三方匹配'].map((t) => (
                <span key={t} className="inline-flex items-center gap-1.5 bg-white/10 border border-white/15 rounded-full px-3.5 py-1.5">
                  <span className="text-clinical-teal-bright font-bold">✓</span>{t}
                </span>
              ))}
            </div>
          </div>

          {/* 右：视觉 + 数据徽章浮层 */}
          <div className="relative">
            <div className="rounded-3xl overflow-hidden border border-white/15 bg-gradient-to-br from-white/10 to-white/5 aspect-[4/3] flex items-center justify-center">
              <div className="text-center px-8">
                <div className="w-16 h-16 mx-auto rounded-2xl bg-clinical-teal-bright/20 border border-clinical-teal-bright/40 flex items-center justify-center mb-4">
                  <svg className="w-8 h-8 text-clinical-teal-bright" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="1.8">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M15 10l4.55-2.28A1 1 0 0121 8.62v6.76a1 1 0 01-1.45.9L15 14M4 6h10a2 2 0 012 2v8a2 2 0 01-2 2H4a2 2 0 01-2-2V8a2 2 0 012-2z" />
                  </svg>
                </div>
                <p className="text-[#cfe0f2] text-sm font-semibold">居家视频复诊实景</p>
                <p className="text-[#7fa3c7] text-xs mt-1">端到端加密 · 双语问诊 · 全程留痕</p>
              </div>
            </div>
            {/* 数据徽章浮层 */}
            <div className="grid grid-cols-2 gap-3 mt-4">
              {m.map((item) => (
                <div key={item.label} className="bg-white/10 backdrop-blur border border-white/15 rounded-xl px-4 py-3">
                  <p className="text-xl font-extrabold text-[var(--brand-gold)] tabular-nums">{item.value}</p>
                  <p className="text-xs text-[#cfe0f2] mt-0.5">{item.label}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
