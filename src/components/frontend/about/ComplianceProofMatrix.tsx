import Link from 'next/link'

const COMPLIANCE = [
  {
    no: '01',
    title: '医院有牌照',
    icon: '🏥',
    points: ['互联网医院执业许可', 'ICP 备案（粤ICP备2024187661号-1）', '诊金留内地'],
  },
  {
    no: '02',
    title: '医生查得到',
    icon: '🩺',
    points: ['CEPA 短期执业', '国家医师电子注册系统可查', '只做复诊'],
  },
  {
    no: '03',
    title: '开方配药分开',
    icon: '💊',
    points: ['《药剂业及毒药条例》第138章', '互联网药品信息服务备案', '药师独立审单'],
  },
  {
    no: '04',
    title: '通关有依据',
    icon: '🛃',
    points: ['《药品管理法实施条例》第48条', '2026.5.15 施行', '人病药三方匹配完税自用'],
  },
]

export default function ComplianceProofMatrix() {
  return (
    <section id="compliance" className="py-20 bg-white scroll-mt-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-12">
          <p className="text-sm font-bold tracking-[2px] text-clinical-teal-bright uppercase">四层合规资质</p>
          <h2 className="text-2xl md:text-3xl font-extrabold text-brand-navy-deep mt-2">合规基座 · 权威证照</h2>
          <p className="text-gray-500 mt-3 max-w-2xl mx-auto">每一环节都有牌照、可查证、有法条依据，构建可验证的跨境医疗信任。</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
          {COMPLIANCE.map((c) => (
            <div key={c.no} className="bg-[#F4F9F8] border border-gray-100 rounded-2xl p-6 hover:-translate-y-1 hover:shadow-lg hover:border-clinical-teal-bright/40 transition-all duration-300">
              <div className="flex items-center gap-3 mb-4">
                <span className="text-2xl">{c.icon}</span>
                <div>
                  <p className="text-xs font-bold text-clinical-teal-bright">{c.no}</p>
                  <h3 className="font-bold text-brand-navy-deep">{c.title}</h3>
                </div>
              </div>
              <ul className="space-y-2">
                {c.points.map((p) => (
                  <li key={p} className="text-sm text-gray-600 flex gap-2 leading-relaxed">
                    <span className="text-clinical-teal-bright font-bold shrink-0">✓</span>{p}
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        {/* 证照画廊入口 */}
        <div className="mt-10 bg-gradient-to-br from-brand-navy-deep to-[#144d7c] rounded-2xl p-8 flex flex-col md:flex-row items-center justify-between gap-6">
          <div>
            <h3 className="text-xl font-bold text-white">权威证照 · 高清脱敏核验</h3>
            <p className="text-sm text-[#cfe0f2] mt-2 max-w-xl">
              营业执照、医疗机构执业许可证、ICP备案、互联网药品信息服务备案凭证、港澳医师短期行医执业证书、三单样张——全部支持在线核验，隐私字段自动打码。
            </p>
          </div>
          <Link
            href="/about/compliance-credentials"
            className="shrink-0 px-6 py-3 bg-clinical-teal-bright text-white font-bold rounded-xl hover:bg-[#009184] transition-colors"
          >
            查看全部证照
          </Link>
        </div>
      </div>
    </section>
  )
}
