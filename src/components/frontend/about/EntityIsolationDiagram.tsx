const ENTITIES = [
  {
    no: '01',
    name: '平台 · 港壹医',
    role: '患者服务平台',
    color: '#00A896',
    points: ['建档 · 预约 · 订单', '物流与售后跟踪', '全程数据留痕'],
  },
  {
    no: '02',
    name: '医院 · 广州南沙信兴互联网医院',
    role: '互联网医院',
    color: '#0D2B4E',
    points: ['视频诊室 · 只做复诊', '诊金收取（不经境外账户）', '内地病历留存'],
  },
  {
    no: '03',
    name: '药房 · 香港持牌药房',
    role: '持牌药房',
    color: 'var(--brand-gold)',
    points: ['凭方配药 · 药师审单', '原包装交寄 · 一盒一码', '药费留港（不占外汇额度）'],
  },
]

const FUND_FLOW = ['内地医院收诊金', '香港医生开方', '香港药师审方', '持牌药房配药', '个人自用申报', '完税直邮签收']

export default function EntityIsolationDiagram() {
  return (
    <section id="who" className="py-20 bg-[#F4F9F8] scroll-mt-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-10">
          <p className="text-sm font-bold tracking-[2px] text-clinical-teal-bright uppercase">三元主体隔离</p>
          <h2 className="text-2xl md:text-3xl font-extrabold text-brand-navy-deep mt-2">双地双牌照 · 医药分家 · 三单分离</h2>
        </div>

        {/* 核心声明条 */}
        <div className="max-w-4xl mx-auto mb-12 bg-white border-l-4 border-[#D97706] rounded-r-xl px-6 py-5 shadow-sm">
          <p className="text-brand-navy-deep font-semibold leading-relaxed">
            这不是「跨境卖药」，而是患者本人的个人跨境购药行为。
            <span className="text-[#D97706]">平台与医院不销售处方药；按内地规定只做复诊、不做首诊。</span>
          </p>
        </div>

        {/* 三列架构卡片 */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {ENTITIES.map((e) => (
            <div
              key={e.no}
              className="bg-white rounded-2xl border border-gray-100 p-7 hover:-translate-y-1 hover:shadow-xl transition-all duration-300"
            >
              <div className="flex items-center gap-3 mb-4">
                <span className="text-3xl font-extrabold" style={{ color: e.color }}>{e.no}</span>
                <div>
                  <h3 className="font-bold text-brand-navy-deep leading-snug">{e.name}</h3>
                  <p className="text-xs text-gray-500 mt-0.5">{e.role}</p>
                </div>
              </div>
              <ul className="space-y-2.5">
                {e.points.map((p) => (
                  <li key={p} className="text-sm text-gray-600 flex gap-2 leading-relaxed">
                    <span className="text-clinical-teal-bright font-bold shrink-0">✓</span>{p}
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        {/* 资金与单据流向示意条 */}
        <div className="mt-10 bg-white rounded-2xl border border-gray-100 p-6">
          <p className="text-xs font-bold tracking-[2px] text-gray-500 uppercase mb-4 text-center">资金与单据流向</p>
          <div className="flex flex-wrap items-center justify-center gap-2">
            {FUND_FLOW.map((step, i) => (
              <div key={step} className="flex items-center gap-2">
                <span className="px-3 py-1.5 rounded-full text-xs font-semibold bg-[#F4F9F8] text-brand-navy-deep border border-gray-200 whitespace-nowrap">
                  {step}
                </span>
                {i < FUND_FLOW.length - 1 && (
                  <span className="text-clinical-teal-bright font-bold">→</span>
                )}
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  )
}
