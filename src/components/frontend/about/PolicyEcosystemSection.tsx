export type PolicyPoint = { title: string; desc: string }

const DEFAULT_POLICY: PolicyPoint[] = [
  { title: '健康中国 2030', desc: '《健康中国2030》规划纲要明确支持「互联网+医疗健康」发展，鼓励建设互联网医院、推动远程医疗及在线诊疗服务。' },
  { title: '国家卫健委数据安全规范', desc: '全面推动医疗数据互联互通与信息化建设，确保跨境病历、处方及药品追溯数据的绝对安全与透明。' },
  { title: '粤港澳大湾区发展规划纲要', desc: '积极推动粤港澳医疗资源共享与跨境医疗服务，简化港澳医疗专业人员在內地执业审批。' },
]

const MILESTONES = [
  {
    date: '2026.5 之后',
    title: '国际药厂数智医疗对接',
    desc: '与 Merck 等国际药厂深入推进数智医疗及跨境药品供应链互补对接（MOU 签约）。',
  },
  {
    date: '2026.9',
    title: 'BIOHK 2026 · 数智家医签约',
    desc: '香港会议展览中心举办「数智家医」签约仪式与圆桌论坛，汇聚医疗界领袖探讨香港国际医疗枢纽。',
  },
]

export default function PolicyEcosystemSection({ policyPoints }: { policyPoints?: PolicyPoint[] | null }) {
  const p = policyPoints && policyPoints.length > 0 ? policyPoints : DEFAULT_POLICY

  return (
    <section className="py-20 bg-white scroll-mt-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-12">
          <p className="text-sm font-bold tracking-[2px] text-clinical-teal-bright uppercase">政策背景与生态合作</p>
          <h2 className="text-2xl md:text-3xl font-extrabold text-brand-navy-deep mt-2">顺应国家战略 · 布局湾区生态</h2>
        </div>

        {/* 三大政策支柱 */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-14">
          {p.map((item, i) => (
            <div key={i} className="bg-[#F4F9F8] border border-gray-100 rounded-2xl p-7 hover:-translate-y-1 hover:shadow-lg transition-all duration-300">
              <div className="w-10 h-10 rounded-full bg-brand-navy-deep text-[var(--brand-gold)] font-bold flex items-center justify-center text-sm mb-4">
                {String(i + 1).padStart(2, '0')}
              </div>
              <h3 className="font-bold text-brand-navy-deep">{item.title}</h3>
              <p className="text-sm text-gray-600 mt-2.5 leading-relaxed">{item.desc}</p>
            </div>
          ))}
        </div>

        {/* 合作里程碑时间轴 */}
        <div className="max-w-4xl mx-auto">
          <h3 className="text-center font-bold text-brand-navy-deep mb-8">合作里程碑</h3>
          <div className="relative border-l-2 border-clinical-teal-bright/30 pl-8 space-y-10 ml-4">
            {MILESTONES.map((m) => (
              <div key={m.date} className="relative">
                <span className="absolute -left-[41px] top-1 w-4 h-4 rounded-full bg-clinical-teal-bright border-4 border-[#F4F9F8]" />
                <p className="text-sm font-bold text-clinical-teal-bright">{m.date}</p>
                <h4 className="font-bold text-brand-navy-deep mt-1">{m.title}</h4>
                <p className="text-sm text-gray-600 mt-1.5 leading-relaxed">{m.desc}</p>
              </div>
            ))}
          </div>
        </div>

        {/* B2B2C 生态合作 */}
        <div className="mt-14 bg-gradient-to-br from-brand-navy-deep to-[#144d7c] rounded-2xl p-8 text-center">
          <h3 className="text-xl font-bold text-white">B2B2C 生态合作</h3>
          <p className="text-sm text-[#cfe0f2] mt-3 max-w-2xl mx-auto">
            面向保险、健康险、中高端医康养服务机构，提供专属渠道页、权益包兑换码、客户转介跟踪与分润结算。
          </p>
          <div className="mt-5 flex flex-wrap justify-center gap-2">
            {['保险机构', '健康险', '中高端医康养机构'].map((t) => (
              <span key={t} className="px-4 py-1.5 rounded-full text-sm bg-white/10 border border-white/20 text-white">{t}</span>
            ))}
          </div>
        </div>
      </div>
    </section>
  )
}
