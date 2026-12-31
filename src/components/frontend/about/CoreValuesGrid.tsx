export type CoreValue = { title: string; desc: string }

const DEFAULT_VALUES: CoreValue[] = [
  { title: '核心定位：「港壹医」', desc: '全国首家港资互联网医院平台，覆盖全科、心脏科、肿瘤科、眼科、精神科等，内地中高端患者无需赴港就医，一键预约全球优质前沿医疗资源。' },
  { title: '数字闭环：全周期管理', desc: 'IoT 智能硬件 + AI 大语言模型，实现「监测 — 分析 — 咨询 — 问诊 — 合规处方 — 药品直邮 — 随访」全程数字化管理。' },
  { title: '伙伴赋能：多维变现', desc: '面向保险、健康险、中高端医康养机构的 B2B2C 可规模化模型，提供灵活、高效、可复制的商业变现。' },
]

export default function CoreValuesGrid({ values }: { values?: CoreValue[] | null }) {
  const v = values && values.length > 0 ? values : DEFAULT_VALUES
  return (
    <section className="py-20 bg-white scroll-mt-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-12">
          <p className="text-sm font-bold tracking-[2px] text-clinical-teal-bright uppercase">三大核心价值</p>
          <h2 className="text-2xl md:text-3xl font-extrabold text-brand-navy-deep mt-2">我们是谁，做什么</h2>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {v.map((item, i) => (
            <div key={i} className="bg-[#F4F9F8] border border-gray-100 rounded-2xl p-8 hover:-translate-y-1 hover:shadow-xl hover:border-clinical-teal-bright/40 transition-all duration-300">
              <p className="text-3xl font-extrabold text-clinical-teal-bright">{String(i + 1).padStart(2, '0')}</p>
              <h3 className="text-lg font-bold text-brand-navy-deep mt-3">{item.title}</h3>
              <p className="text-sm text-gray-600 mt-3 leading-relaxed">{item.desc}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}
