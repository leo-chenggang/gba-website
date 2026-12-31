import Link from 'next/link'

export type ValueAddedService = { title: string; desc: string; tag: string }

const DISEASE_PACKS = [
  { name: '慢病共治包', items: ['糖代谢', '心脑血管', '痛风尿酸'] },
  { name: '人群关爱包', items: ['银发长者 60+', '中年男士 35–55', '女性健康 25–55', '青少年 6–18'] },
]

const TIERS = [
  { label: '3 个月', note: '入门体验' },
  { label: '6 个月', note: '疗程管理' },
  { label: '12 个月', note: '最省 · 全年守护', highlight: true },
]

const SEASONS = ['Q1 建档', 'Q2 复诊', 'Q3 复盘', 'Q4 年度评估']

const DEFAULT_SERVICES: ValueAddedService[] = [
  { title: '跨境医疗专车', desc: '港深两地专车接送，一站式到港就医交通安排。', tag: '费用另计' },
  { title: '尚医通 · 到港就医', desc: '养和 / 港怡 / 仁安 / 港安等香港名院绿色通道。', tag: '费用另计' },
  { title: '数智家医 · 24小时监测', desc: '动态心电 / 蓝牙血糖，阈值预警直推医生复诊视窗。', tag: '费用另计' },
]

export default function ServicesPreviewTabs({ services }: { services?: ValueAddedService[] | null }) {
  const svc = services && services.length > 0 ? services : DEFAULT_SERVICES

  return (
    <section id="services" className="py-20 bg-[#F4F9F8] scroll-mt-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-12">
          <p className="text-sm font-bold tracking-[2px] text-clinical-teal-bright uppercase">权益包与增值服务</p>
          <h2 className="text-2xl md:text-3xl font-extrabold text-brand-navy-deep mt-2">权益与生态 · 慢病管理一站配齐</h2>
        </div>

        {/* 权益包分类 */}
        <div className="grid md:grid-cols-2 gap-6 mb-10">
          {DISEASE_PACKS.map((pack) => (
            <div key={pack.name} className="bg-white rounded-2xl border border-gray-100 p-7">
              <h3 className="font-bold text-brand-navy-deep mb-4 flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-clinical-teal-bright" />
                {pack.name}
              </h3>
              <div className="flex flex-wrap gap-2">
                {pack.items.map((item) => (
                  <span key={item} className="px-3.5 py-1.5 rounded-full bg-[#F4F9F8] text-sm text-brand-navy-deep border border-gray-200">
                    {item}
                  </span>
                ))}
              </div>
            </div>
          ))}
        </div>

        {/* 档位指示器 */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
          {TIERS.map((t) => (
            <div
              key={t.label}
              className={`rounded-xl p-5 text-center border ${
                t.highlight ? 'bg-brand-navy-deep text-white border-brand-navy-deep' : 'bg-white text-brand-navy-deep border-gray-100'
              }`}
            >
              <p className="text-lg font-extrabold">{t.label}</p>
              <p className={`text-xs mt-1 ${t.highlight ? 'text-[#cfe0f2]' : 'text-gray-500'}`}>{t.note}</p>
            </div>
          ))}
        </div>
        {/* 四季服务节奏条 */}
        <div className="flex items-center justify-center gap-2 mb-12">
          {SEASONS.map((s, i) => (
            <div key={s} className="flex items-center gap-2">
              <span className="px-3 py-1.5 rounded-full text-xs font-semibold bg-white text-brand-navy-deep border border-gray-200">{s}</span>
              {i < SEASONS.length - 1 && <span className="text-clinical-teal-bright">→</span>}
            </div>
          ))}
        </div>

        {/* 三大增值服务 */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5 mb-8">
          {svc.map((s) => (
            <div key={s.title} className="bg-white rounded-2xl border border-gray-100 p-6 hover:-translate-y-1 hover:shadow-lg transition-all duration-300">
              <div className="flex items-center justify-between mb-3">
                <h3 className="font-bold text-brand-navy-deep">{s.title}</h3>
                <span className="text-xs font-semibold text-[#D97706] bg-[#FEF3C7] rounded-full px-2.5 py-1">{s.tag}</span>
              </div>
              <p className="text-sm text-gray-600 leading-relaxed">{s.desc}</p>
            </div>
          ))}
        </div>

        {/* 合规注脚 + CTA */}
        <div className="bg-white border border-gray-100 rounded-2xl p-6 flex flex-col md:flex-row items-center justify-between gap-4">
          <p className="text-xs text-gray-500 leading-relaxed max-w-2xl">
            ⚠️ 处方药须经医生复诊评估后凭方实名购买；包内营养补充组合为保健食品，不能代替药物治疗疾病。
          </p>
          <Link
            href="/rights"
            className="shrink-0 px-6 py-3 bg-clinical-teal-bright text-white font-bold rounded-xl hover:bg-[#009184] transition-colors"
          >
            查看权益包详情
          </Link>
        </div>
      </div>
    </section>
  )
}
