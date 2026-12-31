import type { Metadata } from 'next'
import prisma from '@/lib/prisma'
import { SITE_URL } from '@/lib/config/site'
import AppointmentForm from '@/components/frontend/AppointmentForm'
import PartnerProcurementForm from '@/components/frontend/PartnerProcurementForm'
import {
  Sparkles, Flower2, Stethoscope, Syringe, MapPin, Train, Gem, Heart,
  Clock, ShieldCheck, ArrowDown, Phone,
} from 'lucide-react'

// ══════════════════════════════════════════════════════════════════
// KEE 醫美中心 — 女性向醫美 + 全科守護 獨立落地頁
// 設計系統（逆向世界頂級女性醫美競品所得，非 AI 藍）：
//   暖象牙 #F7F2EC · 莓果玫瑰 #A65A6A · 深酒紅 #3A1F26 · 香檳金 #C9A84C
//   襯線標題（Noto Serif SC / Songti SC）+ 無襯線正文（PingFang）
// 閉環：展示 → 了解 → 預約（落庫）→ 後台跟進
// ══════════════════════════════════════════════════════════════════

export const revalidate = 300

export const metadata: Metadata = {
  title: 'KEE 醫美中心 · 臻萃醫美 全科守護',
  description: '香港上環信德中心西座 28 樓，約 3,000 呎雙區獨立規劃，集醫學美容、專業美容、線下診症與疫苗注射於一體的女性健康美學據點。',
}

// 服務圖示映射（lucide）
const SERVICE_ICONS: Record<string, React.ComponentType<{ className?: string }>> = {
  Sparkles: Sparkles,
  Flower2: Flower2,
  Stethoscope: Stethoscope,
  Syringe: Syringe,
}

const SERIF: React.CSSProperties = { fontFamily: "'Noto Serif SC','Songti SC','STSong','Georgia',serif" }

// 診所 SEO 結構化數據（HealthAndBeautyBusiness）
const clinicSchema = {
  '@context': 'https://schema.org',
  '@type': 'HealthAndBeautyBusiness',
  name: 'KEE Medical Center',
  alternateName: 'KEE 醫美中心',
  description: '集醫療門診、醫學美容、生活美容及保健養生於一體的香港健康美學據點。',
  address: {
    '@type': 'PostalAddress',
    streetAddress: '干諾道中 168-200 號信德中心西座 28 樓 2810 室',
    addressLocality: '香港',
    addressRegion: '上環',
    addressCountry: 'HK',
  },
  url: `${SITE_URL}/medical-aesthetics`,
  telephone: '+852',
  makesOffer: [],
}

export default async function MedicalAestheticsPage() {
  const [services, products, supplements, packages] = await Promise.all([
    prisma.aestheticService.findMany({ where: { isActive: true }, orderBy: { sortOrder: 'asc' } }),
    prisma.aestheticProduct.findMany({ where: { isActive: true }, orderBy: { sortOrder: 'asc' } }),
    prisma.wellnessSupplement.findMany({ where: { isActive: true }, orderBy: { sortOrder: 'asc' } }),
    prisma.rightPackage.findMany({ where: { isActive: true }, orderBy: { sortOrder: 'asc' } }),
  ])

  const sectionTitle = 'text-3xl sm:text-4xl font-bold text-[#201A18] mb-3'
  const sectionSub = 'text-sm text-aesthetics-rose tracking-[0.2em] uppercase mb-1'

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(clinicSchema).replace(/</g, '\\u003c') }} />

      {/* ① 預告條 */}
      <div className="bg-[#3A1F26] text-[#F5E8DC] text-center text-xs sm:text-sm py-2.5 px-4 tracking-wide">
        信德中心全新旗艦空間 · 裝修籌備中 · 敬請期待
      </div>

      {/* ② Hero */}
      <section className="relative overflow-hidden bg-gradient-to-br from-[#F3E6E4] via-[#F7F2EC] to-[#F7F2EC]">
        {/* 柔和裝飾光斑 */}
        <div className="pointer-events-none absolute -top-20 -right-20 w-80 h-80 rounded-full bg-aesthetics-rose/10 blur-3xl" />
        <div className="pointer-events-none absolute top-40 -left-24 w-72 h-72 rounded-full bg-brand-gold/15 blur-3xl" />

        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 lg:py-28">
          <div className="max-w-2xl">
            <p className="text-sm tracking-[0.35em] text-aesthetics-rose uppercase mb-5">KEE Medical Center</p>
            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-bold text-[#201A18] leading-tight mb-6" style={SERIF}>
              臻萃醫美<br /><span className="text-aesthetics-rose">全科守護</span>
            </h1>
            <p className="text-base sm:text-lg text-[#5C4A44] leading-relaxed mb-8">
              集醫療門診、醫學美容、生活美容及保健養生於一體，於香港上環核心地段，為您打造一站式健康美學據點。
            </p>
            <div className="flex flex-wrap gap-4">
              <a href="#appointment" className="inline-flex items-center gap-2 px-8 py-3.5 rounded-full bg-aesthetics-rose text-white text-sm font-semibold hover:bg-[#8E4A59] transition-colors shadow-lg shadow-aesthetics-rose/25">
                預約諮詢 <ArrowDown className="w-4 h-4" />
              </a>
              <a href="#services" className="inline-flex items-center gap-2 px-8 py-3.5 rounded-full border border-aesthetics-rose/40 text-aesthetics-rose text-sm font-semibold hover:bg-aesthetics-rose/5 transition-colors">
                探索服務
              </a>
            </div>
          </div>

          {/* 信任標記 */}
          <div className="mt-14 flex flex-wrap gap-x-8 gap-y-3 text-sm text-[#5C4A44]">
            <span className="inline-flex items-center gap-2"><ShieldCheck className="w-4 h-4 text-aesthetics-rose" /> 持牌醫療團隊</span>
            <span className="inline-flex items-center gap-2"><Gem className="w-4 h-4 text-brand-gold" /> 高端注射及儀器</span>
            <span className="inline-flex items-center gap-2"><Heart className="w-4 h-4 text-aesthetics-rose" /> 女性專屬美學</span>
          </div>
        </div>
      </section>

      {/* ③ 旗艦空間 */}
      <section className="py-20 bg-[#F7F2EC]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid lg:grid-cols-2 gap-12 items-center">
            <div>
              <p className={sectionSub}>旗艦空間</p>
              <h2 className={sectionTitle} style={SERIF}>雙區獨立規劃，私隱與舒適兼備</h2>
              <p className="text-[#5C4A44] leading-relaxed mb-6">
                位於上環信德中心西座 28 樓，佔地約 3,000 呎，空間規劃清晰分明：一邊打造恬靜私密的美容空間，另一邊設有專業嚴謹的醫療診症空間。無論是日常求診、注射療程或美容護理，都能在流暢舒適的動線中安心體驗。
              </p>
              <div className="grid grid-cols-3 gap-4">
                {[
                  { k: '約 3,000 呎', v: '寬敞格局' },
                  { k: '雙區分流', v: '美容 + 醫療' },
                  { k: '上環信德', v: '核心地段' },
                ].map((s) => (
                  <div key={s.k} className="bg-white rounded-2xl p-5 text-center border border-[#E5D8D2]">
                    <p className="text-xl font-bold text-aesthetics-rose" style={SERIF}>{s.k}</p>
                    <p className="text-xs text-[#A89B94] mt-1">{s.v}</p>
                  </div>
                ))}
              </div>
            </div>
            <div className="rounded-3xl bg-gradient-to-br from-[#3A1F26] to-[#5C2E39] p-10 text-[#F5E8DC] shadow-xl">
              <p className="text-xs tracking-[0.25em] text-brand-gold uppercase mb-4">Coming Soon</p>
              <h3 className="text-2xl font-bold mb-6" style={SERIF}>旗艦空間即將啟幕</h3>
              <ul className="space-y-4 text-sm">
                {['醫療門診 · 全科診症', '醫學美容 · 注射及儀器', '生活美容 · 深層護理', '保健養生 · 內在調理'].map((t) => (
                  <li key={t} className="flex items-center gap-3">
                    <span className="w-2 h-2 rounded-full bg-brand-gold shrink-0" />{t}
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </section>

      {/* ④ 核心服務 */}
      <section id="services" className="py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <p className={sectionSub}>核心服務項目</p>
            <h2 className={sectionTitle} style={SERIF}>一站式健康美學</h2>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {services.map((s) => {
              const Icon = SERVICE_ICONS[s.icon || ''] || Sparkles
              return (
                <div key={s.key} className="group bg-[#FBF7F2] rounded-2xl p-7 border border-[#E5D8D2] hover:shadow-lg hover:border-aesthetics-rose/30 transition-all">
                  <div className="w-14 h-14 rounded-2xl bg-aesthetics-rose/10 flex items-center justify-center mb-5 group-hover:bg-aesthetics-rose transition-colors">
                    <Icon className="w-7 h-7 text-aesthetics-rose group-hover:text-white transition-colors" />
                  </div>
                  <h3 className="text-lg font-bold text-[#201A18] mb-1">{s.title}</h3>
                  {s.titleEn && <p className="text-xs text-brand-gold uppercase tracking-wide mb-3">{s.titleEn}</p>}
                  <p className="text-sm text-[#5C4A44] leading-relaxed">{s.description}</p>
                </div>
              )
            })}
          </div>
        </div>
      </section>

      {/* ⑤ 醫美產品 */}
      <section className="py-20 bg-[#F7F2EC]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <p className={sectionSub}>香港熱門醫美產品</p>
            <h2 className={sectionTitle} style={SERIF}>自然美學，量身訂製</h2>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {products.map((p) => (
              <div key={p.id} className="bg-white rounded-2xl p-7 border border-[#E5D8D2] hover:shadow-lg hover:border-aesthetics-rose/30 transition-all flex flex-col">
                <div className="flex items-start justify-between mb-4">
                  <h3 className="text-xl font-bold text-[#201A18]" style={SERIF}>{p.name}</h3>
                </div>
                {p.nickname && (
                  <span className="self-start inline-flex items-center px-3 py-1 rounded-full bg-aesthetics-rose text-white text-xs font-medium mb-4">{p.nickname}</span>
                )}
                {p.tagline && <p className="text-sm font-semibold text-aesthetics-rose mb-2">{p.tagline}</p>}
                <p className="text-sm text-[#5C4A44] leading-relaxed">{p.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ⑥ 保健品 */}
      <section className="py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <p className={sectionSub}>香港熱門美容保健品</p>
            <h2 className={sectionTitle} style={SERIF}>由內而外，煥發光采</h2>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {supplements.map((sp) => (
              <div key={sp.id} className="bg-[#FBF7F2] rounded-2xl p-7 border border-[#E5D8D2] hover:shadow-lg hover:border-brand-gold/40 transition-all flex flex-col">
                {sp.madeIn && (
                  <span className="self-start inline-flex items-center px-3 py-1 rounded-full bg-brand-gold/15 text-[#8A6B2F] text-xs font-medium mb-4">{sp.madeIn}</span>
                )}
                <h3 className="text-lg font-bold text-[#201A18] mb-3">{sp.name}</h3>
                {sp.nameEn && <p className="text-xs text-[#A89B94] mb-3">{sp.nameEn}</p>}
                <p className="text-sm text-[#5C4A44] leading-relaxed">{sp.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ⑦ 合作方採購（B2B · 內地合作方） */}
      <section id="partner-procurement" className="py-20 bg-[#F3E6E4]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid lg:grid-cols-2 gap-12 items-start">
            <div>
              <p className={sectionSub}>B2B · 內地合作方</p>
              <h2 className={sectionTitle} style={SERIF}>合作方採購與權益包分銷</h2>
              <p className="text-[#5C4A44] leading-relaxed mb-6">
                面向內地醫療機構、藥房、健康管理公司及跨境貿易合作方，提供香港熱門醫美產品、美容保健品，以及慢病共治權益包的批量採購與分銷合作。線下報價、專人跟進，全程可追溯。
              </p>
              <ul className="space-y-3 text-sm text-[#5C4A44]">
                {['香港熱門醫美產品（注射類）批量採購', '台灣／日本製造保健品分銷', '慢病共治權益包（3 專治包 + 4 人群包）代理', '線下報價 · 專人對接 · 合規溯源'].map((t) => (
                  <li key={t} className="flex items-start gap-2.5">
                    <span className="w-1.5 h-1.5 rounded-full bg-aesthetics-rose mt-1.5 shrink-0" />{t}
                  </li>
                ))}
              </ul>
            </div>
            <div className="bg-white rounded-3xl p-8 shadow-xl">
              <h3 className="text-2xl font-bold mb-1" style={SERIF}>合作方採購詢價</h3>
              <p className="text-sm text-[#5C4A44] mb-6">選擇採購項目，留下聯絡方式，商務團隊將線下與您確認報價。</p>
              <PartnerProcurementForm products={products} supplements={supplements} packages={packages} />
            </div>
          </div>
        </div>
      </section>

      {/* ⑧ 地址 / 交通 */}
      <section className="py-20 bg-[#3A1F26] text-[#F5E8DC]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid lg:grid-cols-2 gap-12">
            <div>
              <p className="text-xs tracking-[0.25em] text-brand-gold uppercase mb-3">聯絡我們</p>
              <h2 className="text-3xl sm:text-4xl font-bold mb-6" style={SERIF}>蒞臨 KEE 醫美中心</h2>
              <ul className="space-y-5 text-sm leading-relaxed">
                <li className="flex items-start gap-3">
                  <MapPin className="w-5 h-5 text-brand-gold shrink-0 mt-0.5" />
                  <span>香港上環干諾道中 168-200 號<br />信德中心西座 28 樓 2810 室</span>
                </li>
                <li className="flex items-start gap-3">
                  <Train className="w-5 h-5 text-brand-gold shrink-0 mt-0.5" />
                  <span>港鐵上環站 D 出口步行即達，鄰近港澳碼頭及中環核心商貿區</span>
                </li>
                <li className="flex items-start gap-3">
                  <Clock className="w-5 h-5 text-brand-gold shrink-0 mt-0.5" />
                  <span>敬請預約，我們將為您安排專屬時段</span>
                </li>
                <li className="flex items-start gap-3">
                  <Phone className="w-5 h-5 text-brand-gold shrink-0 mt-0.5" />
                  <span>預約諮詢請填寫右方表單</span>
                </li>
              </ul>
            </div>
            <div id="appointment" className="bg-[#FBF7F2] text-[#201A18] rounded-3xl p-8 shadow-xl">
              <h3 className="text-2xl font-bold mb-1" style={SERIF}>預約諮詢</h3>
              <p className="text-sm text-[#5C4A44] mb-6">留下您的聯絡方式，我們會盡快回覆。</p>
              <AppointmentForm />
            </div>
          </div>
        </div>
      </section>
    </>
  )
}
