import Link from 'next/link'
import SectionHeader from './SectionHeader'

// 价值主张模块（左文右视觉卡片，对齐世界级医疗企业的「Why Choose Us」图文混排模式）
const valuePoints = [
  { title: '香港医生远程问诊', desc: '香港医务委员会注册医生在线问诊，不出境享香港优质医疗' },
  { title: '香港原厂药品直送', desc: '华兴药行持牌配药，合规跨境配送，全程可追溯' },
  { title: '全程合规可追溯', desc: '互联网医院资质 + 香港《药剂业及毒药条例》Cap.138 合规' },
]

export default function ValueProposition() {
  return (
    <section className="py-20 bg-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid md:grid-cols-2 gap-12 items-center">
          {/* 左文：价值主张 */}
          <div>
            <SectionHeader
              eyebrow="Why Choose Us"
              title="连接大湾区优质医疗资源"
              subtitle="不出境，即享香港优质医疗"
              align="left"
            />
            <div className="space-y-5">
              {valuePoints.map((p) => (
                <div key={p.title} className="flex gap-4 items-start">
                  <div className="w-10 h-10 rounded-lg bg-[var(--brand-navy)] text-[var(--brand-gold)] flex items-center justify-center font-bold shrink-0">
                    ✓
                  </div>
                  <div>
                    <p className="font-semibold text-[var(--brand-navy)]">{p.title}</p>
                    <p className="text-sm text-gray-500 mt-0.5 leading-relaxed">{p.desc}</p>
                  </div>
                </div>
              ))}
            </div>
            <Link
              href="/about"
              className="mt-8 inline-flex items-center gap-2 px-6 py-3 bg-[var(--brand-gold)] text-[var(--brand-navy)] font-semibold rounded-lg hover:bg-[#d4b55a] transition-colors"
            >
              了解港壹醫 <span aria-hidden>→</span>
            </Link>
          </div>

          {/* 右图：深蓝渐变视觉卡片 */}
          <div className="relative">
            <div className="aspect-[4/3] rounded-2xl bg-gradient-to-br from-[var(--brand-navy)] to-brand-navy-soft flex items-center justify-center text-center p-8 shadow-xl">
              <div>
                <p className="text-5xl sm:text-6xl font-bold text-[var(--brand-gold)] mb-4">港壹醫</p>
                <p className="text-white/80 text-lg">香港优质医疗 · 直达大湾区</p>
                <div className="w-16 h-1 bg-[var(--brand-gold)] rounded-full mx-auto mt-6" />
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
