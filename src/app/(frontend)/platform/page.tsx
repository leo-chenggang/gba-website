import Link from 'next/link'
import prisma from '@/lib/prisma'
import SectionHeader from '@/components/frontend/SectionHeader'
import AboutTabs from '@/components/frontend/AboutTabs'

export const revalidate = 3600

// 安全解析 JSON（失败返回 null）
function parseJson<T>(s?: string | null): T | null {
  if (!s) return null
  try { return JSON.parse(s) as T } catch { return null }
}

// ===== 默认内容（数据库为空时的兜底，与 PDF2 一致）=====
const DEFAULT_VALUES = [
  { title: '核心定位：「港壹醫」', desc: '全國首家港資互聯網醫院平台，內地中高端患者無需赴港就醫，即可一鍵預約尊享全球最優質、前沿的醫療資源。' },
  { title: '數字閉環：全週期管理', desc: '完美結合智能硬件 IoT 接入、AI 大語言模型。實現「監測 — 分析 — 諮詢 — 問診 — 合規處方 — 藥品直郵 — 隨訪」的全程數字化管理。' },
  { title: '夥伴賦能：多維變現', desc: '依託強大醫藥資源和全國首家合法合規平台，為保險、健康險、中高端醫康養服務機構提供靈活、高效、可規模化複製的商業變現模型。' },
]

const DEFAULT_COMPLIANCE = [
  { layer: '第一層面', title: '合規的醫療衛生專業人員 + 平台資質與診金結算', points: [
    '醫師資質：嚴格遵守《中國互聯網診療辦法（暫行）》第 14 條，視診醫生具備內地合法執業資格。',
    'CEPA 短期執業：香港法定註冊醫療衛生專業人員可在內地短期執業（最長 3 年、期滿可延期）。',
    '平台資質：依託「廣州南沙信興互聯網醫院」，持正規《營業執照》及互聯網醫院牌照。',
    '診金閉環：患者支付診金至內地互聯網醫院，資金在內地合法合規流轉，不經境外帳戶。',
  ]},
  { layer: '第二層面', title: '處方審核與藥費支付', points: [
    '雙重身份開方：醫生以「香港醫生身份」開立香港處方，嚴格遵循兩地監管要求。',
    '藥師審核（醫藥分家）：處方流轉到香港註冊藥劑師審核後配藥。',
    '嚴格遵守香港法例第 138 章《藥劑業及毒藥條例》。',
    '資金流向：藥費支付至香港，即時匯率結算，不佔用 5 萬美元的外匯額度。',
  ]},
  { layer: '第三層面', title: '跨境物流與海關完稅', points: [
    '新法規支撐：《中華人民共和國藥品管理法實施條例》第 48 條。',
    '個人攜帶、郵寄少量藥品進境，應以合理自用數量為限。',
    '海關判定核心：本人身份信息＋對應病症＋正規醫院處方，做到人、病、藥三方匹配。',
    '實名病人購買處方藥物後委託物流商速運，完稅後過關到內地自用。',
  ]},
]

const DEFAULT_STEPS = [
  { step: '1', title: '線上視像問診', desc: '用戶預約後接入端到端加密系統，香港專科或全科醫生實時高清在線，親診問詢病情及評估上傳病歷。' },
  { step: '2', title: '合規醫療建議', desc: '根據視診結果開出合規雙語處方及醫療建議書：香港醫生用內地醫師身份開出醫療建議書，同時以「香港醫生」身份開立香港處方。' },
  { step: '3', title: '自動購藥對接', desc: '系統自動將加密處方同步至香港實體診所，用戶一鍵在線核對藥物、運費，完成支付與行郵稅結算。醫藥分家，藥費支付到香港公司。' },
  { step: '4', title: '跨境直郵到家', desc: '專業醫藥物流快遞及 QR code 跟蹤溯源，患者本人憑身份核驗簽收，一般 5–7 天送達家中。' },
]

const DEFAULT_COOP = [
  { title: '跨境藥品供應鏈對接', desc: '以大灣區為核心樞紐，打通內地與香港藥品流通關鍵節點，實現研發、生產與流通環節的資源互補，構建高效、穩定的跨境醫藥協同體系。' },
  { title: '數智醫療驅動創新', desc: '運用大數據與人工智能技術，實現藥物全流程溯源與動態監測，優化庫存調配與物流效率，為藥物供應鏈提供智能化、精準化的技術支撐。' },
  { title: '國際化產業生態共建', desc: '聯合國際頂尖藥廠與大灣區醫療機構，搭建全球化合作平台，推動創新藥物研發成果的快速轉化與市場落地，拓展國際醫藥市場布局。' },
]

const DEFAULT_POLICY = [
  { title: '國家戰略定調', desc: '《健康中國 2030》規劃綱要及國務院相關指導意見明確支持「互聯網+醫療健康」發展，鼓勵建設互聯網醫院、推動遠程醫療及在線診療服務。' },
  { title: '監管創新與扶持', desc: '國家衛健委推進意見：全面推動醫療數據互聯互通與信息化建設，確保跨境病歷、處方及藥品追溯數據的絕對安全與透明。' },
  { title: '大灣區地域紅利', desc: '《粵港澳大灣區發展規劃綱要》積極推動粵港澳醫療資源共享與跨境醫療服務，簡化港澳醫療專業人員在內地執業審批。' },
]

const DEFAULT_FOUNDER_TITLES = [
  '大灣區香港醫生協會創辦人',
  '持有香港醫委會及中國執業醫師雙重資格',
  '特區政府醫學榮譽勳章（M.H）',
  '倫敦大學醫學院畢業，香港醫學專科院士',
  '廣州南沙信興互聯網醫院有限公司創始人',
]

export default async function PlatformPage() {
  const settings = await prisma.siteSettings.findFirst()

  const values = parseJson<{title:string;desc:string}[]>(settings?.aboutCoreValues) || DEFAULT_VALUES
  const complianceLayers = parseJson<{layer:string;title:string;points:string[]}[]>(settings?.aboutComplianceLayers) || DEFAULT_COMPLIANCE
  const steps = parseJson<{step:string;title:string;desc:string}[]>(settings?.aboutFlow) || DEFAULT_STEPS
  const coop = parseJson<{title:string;desc:string}[]>(settings?.aboutCoop) || DEFAULT_COOP
  const policyPoints = parseJson<{title:string;desc:string}[]>(settings?.aboutPolicyPoints) || DEFAULT_POLICY
  const allianceIntro = settings?.aboutAllianceIntro || ''
  const workingGroups = parseJson<{name:string;desc?:string}[]>(settings?.aboutWorkingGroups) || []
  const memberCriteria = parseJson<{title:string;desc?:string}[]>(settings?.aboutMemberCriteria) || []
  const founderName = settings?.aboutFounderName || '劉信通醫生'
  const founderTitles = (settings?.aboutFounderTitles || '').split('\n').map(s => s.trim()).filter(Boolean)
  const founderTitlesFinal = founderTitles.length > 0 ? founderTitles : DEFAULT_FOUNDER_TITLES
  const founderIntro = settings?.aboutFounderIntro || '醫者仁心：倡導「醫療無界限」理念，率先打通跨境遠程醫療通路，帶領香港名醫融入國家醫療大健康體系。'

  return (
    <div>
      {/* Hero */}
      <section className="bg-gradient-to-br from-[var(--brand-navy)] via-brand-navy-soft to-[#123a6b] text-white py-20 relative overflow-hidden">
        <div className="absolute right-[-120px] top-[-120px] w-[420px] h-[420px] rounded-full bg-[radial-gradient(circle,rgba(201,168,76,.25),transparent_70%)]" />
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative">
          <p className="text-sm font-bold tracking-[2px] text-[var(--brand-gold)] uppercase mb-3">立足香港 佈局灣區 聯通世界</p>
          <h1 className="text-4xl md:text-5xl font-extrabold leading-tight">大灣區生命科技：<br className="hidden md:block" />跨境醫療創新的領航者</h1>
          <p className="text-lg text-[#cfe0f2] mt-6 max-w-2xl">
            港壹醫是全國首家港資互聯網醫院平台，內地中高端患者無需赴港就醫，即可一鍵預約尊享全球最優質、前沿的醫療資源。
          </p>
          <div className="mt-6 inline-flex items-center gap-2 bg-white/10 border border-white/20 rounded-full px-4 py-2">
            <span className="text-[var(--brand-gold)] font-bold">✓</span>
            <span className="text-sm">全國首家「港澳互聯網醫院」牌照 · 合法合規 · 權威認證</span>
          </div>
        </div>
      </section>

      <AboutTabs current="platform" />

      {/* 企业核心价值 */}
      <section className="py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="mb-12"><SectionHeader eyebrow="企業核心價值" title="三大核心價值" /></div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {values.map((v, i) => (
              <div key={i} className="bg-[#f7f9fb] border border-gray-100 rounded-2xl p-8 hover:-translate-y-1 hover:shadow-xl hover:border-[var(--brand-gold)]/40 transition-all duration-300">
                <p className="text-3xl font-extrabold text-[var(--brand-gold)]">{String(i + 1).padStart(2, '0')}</p>
                <h3 className="text-lg font-bold text-[var(--brand-navy)] mt-3">{v.title}</h3>
                <p className="text-sm text-gray-600 mt-3 leading-relaxed">{v.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 创办人 */}
      <section className="py-20 bg-[#f7f9fb]">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="bg-white rounded-2xl border border-gray-100 p-8 md:p-12 grid md:grid-cols-2 gap-8">
            <div>
              <p className="text-sm font-bold tracking-[2px] text-[var(--brand-gold)] uppercase">企業創辦人</p>
              <h2 className="text-2xl font-bold text-[var(--brand-navy)] mt-3">{founderName}</h2>
              <p className="text-sm text-gray-500 mt-2">創辦人、醫務總監</p>
              <ul className="mt-6 space-y-2.5 text-sm text-gray-700">
                {founderTitlesFinal.map((t, i) => <li key={i} className="flex gap-2"><span className="text-[var(--brand-gold)] font-bold shrink-0">✓</span><span>{t}</span></li>)}
              </ul>
            </div>
            <div className="flex items-center">
              <p className="text-gray-600 leading-relaxed">{founderIntro}</p>
            </div>
          </div>
        </div>
      </section>

      {/* 跨境合规三层 */}
      <section className="py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="mb-12"><SectionHeader eyebrow="合規" title="跨境視診合規 · 雙重執業資格" subtitle="港醫開方 · 港藥師把關 · 人病藥三方匹配" /></div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {complianceLayers.map((c, i) => (
              <div key={i} className="bg-white border border-gray-100 rounded-2xl p-8 hover:-translate-y-1 hover:shadow-xl hover:border-[var(--brand-gold)]/40 transition-all duration-300">
                <p className="text-sm font-bold text-[var(--brand-gold)]">{c.layer}</p>
                <h3 className="text-base font-bold text-[var(--brand-navy)] mt-2 mb-4">{c.title}</h3>
                <ul className="space-y-2">
                  {c.points.map((pt, j) => (
                    <li key={j} className="text-sm text-gray-600 leading-relaxed flex gap-2">
                      <span className="text-[#1a7f5c] font-bold shrink-0">✓</span>{pt}
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 港医港药四步流程 */}
      <section className="py-20 bg-[#f7f9fb]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="mb-12"><SectionHeader eyebrow="港醫港藥" title="一站式合規購藥流程" /></div>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-5">
            {steps.map((s, i) => (
              <div key={i} className="relative bg-white rounded-xl p-6 border border-gray-100 hover:-translate-y-1 hover:shadow-lg transition-all duration-300">
                <div className="w-9 h-9 rounded-full bg-[var(--brand-navy)] text-[var(--brand-gold)] font-bold flex items-center justify-center text-sm">{s.step || String(i + 1)}</div>
                <h3 className="text-base font-bold text-[var(--brand-navy)] mt-4">{s.title}</h3>
                <p className="text-sm text-gray-600 mt-2 leading-relaxed">{s.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 跨国药厂合作 */}
      <section className="py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="mb-12"><SectionHeader eyebrow="跨國藥廠合作" title="跨境藥品供應鏈協同" /></div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {coop.map((c, i) => (
              <div key={i} className="bg-[#f7f9fb] border border-gray-100 rounded-2xl p-8 hover:-translate-y-1 hover:shadow-xl hover:border-[var(--brand-gold)]/40 transition-all duration-300">
                <p className="text-3xl font-extrabold text-[var(--brand-gold)]">{String(i + 1).padStart(2, '0')}</p>
                <h3 className="text-lg font-bold text-[var(--brand-navy)] mt-3">{c.title}</h3>
                <p className="text-sm text-gray-600 mt-3 leading-relaxed">{c.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 政策背景 */}
      <section className="py-20 bg-[#f7f9fb]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="mb-12"><SectionHeader eyebrow="政策背景" title="大灣區醫療融合的制度優勢" /></div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {policyPoints.map((p, i) => (
              <div key={i} className="relative bg-white rounded-xl p-6 border border-gray-100 hover:-translate-y-1 hover:shadow-lg transition-all duration-300">
                <div className="w-9 h-9 rounded-full bg-[var(--brand-navy)] text-[var(--brand-gold)] font-bold flex items-center justify-center text-sm">{String(i + 1).padStart(2, '0')}</div>
                <h3 className="text-base font-bold text-[var(--brand-navy)] mt-4">{p.title}</h3>
                <p className="text-sm text-gray-600 mt-2 leading-relaxed">{p.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 联盟 */}
      {(allianceIntro || workingGroups.length > 0 || memberCriteria.length > 0) && (
        <section className="py-20 bg-white">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="mb-12"><SectionHeader eyebrow="聯盟" title="香港國際個人醫療服務樞紐建設聯盟" /></div>
            {allianceIntro && <p className="text-gray-600 leading-relaxed max-w-4xl mx-auto mb-12 whitespace-pre-wrap">{allianceIntro}</p>}
            {workingGroups.length > 0 && (
              <div className="grid grid-cols-2 md:grid-cols-3 gap-4 mb-12">
                {workingGroups.map((g, i) => (
                  <div key={i} className="bg-[#f7f9fb] border border-gray-100 rounded-xl p-5">
                    <p className="text-sm font-bold text-[var(--brand-navy)]">{g.name}</p>
                    {g.desc && <p className="text-xs text-gray-600 mt-1 leading-relaxed">{g.desc}</p>}
                  </div>
                ))}
              </div>
            )}
            {memberCriteria.length > 0 && (
              <div className="max-w-4xl mx-auto">
                <h3 className="text-lg font-bold text-[var(--brand-navy)] mb-4 text-center">機構會員邀請準則</h3>
                <ul className="space-y-3">
                  {memberCriteria.map((m, i) => (
                    <li key={i} className="flex gap-3 text-sm text-gray-600 leading-relaxed">
                      <span className="text-[var(--brand-gold)] font-bold shrink-0">({i + 1})</span>
                      <span><span className="font-bold text-[var(--brand-navy)]">{m.title}</span>{m.desc ? `：${m.desc}` : ''}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        </section>
      )}

      {/* BIOHK + B2B2C */}
      <section className="py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid md:grid-cols-2 gap-8">
          <div className="bg-[#f7f9fb] border border-gray-100 rounded-2xl p-8">
            <p className="text-sm font-bold tracking-[2px] text-[var(--brand-gold)] uppercase">BIOHK 2026</p>
            <h3 className="text-lg font-bold text-[var(--brand-navy)] mt-2">數智家醫簽約儀式</h3>
            <p className="text-sm text-gray-600 mt-3 leading-relaxed">
              於香港會議展覽中心舉行，匯聚醫療界領袖探討香港發展為國際醫療樞紐，活動焦點在於推動「數智家醫」合作項目，利用數字化平台促進跨境醫療互聯互通，引領大健康產業國際化。
            </p>
          </div>
          <div className="bg-[#f7f9fb] border border-gray-100 rounded-2xl p-8">
            <p className="text-sm font-bold tracking-[2px] text-[var(--brand-gold)] uppercase">B2B2C 生態</p>
            <h3 className="text-lg font-bold text-[var(--brand-navy)] mt-2">內地核心渠道合作</h3>
            <ul className="text-sm text-gray-600 mt-3 space-y-2 leading-relaxed">
              <li>· 服務賦能：深耕服務建長遠關係</li>
              <li>· 硬核支撐：合規牌照與技術直連</li>
              <li>· 生態共贏：一站式服務創造價值</li>
            </ul>
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-16 bg-gradient-to-br from-[var(--brand-navy)] to-brand-navy-soft text-white">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h2 className="text-2xl font-bold">攜手同行 · 共創大灣區生命科技美好未來</h2>
          <div className="mt-8 flex flex-wrap justify-center gap-4">
            <Link href="/services" className="px-8 py-3 bg-[var(--brand-gold)] text-[var(--brand-navy)] font-bold rounded-xl hover:bg-[#dbb55f] transition-colors">了解服務</Link>
            <Link href="/rights" className="px-8 py-3 border border-white/40 text-white font-bold rounded-xl hover:bg-white/10 transition-colors">查看權益包</Link>
          </div>
        </div>
      </section>
    </div>
  )
}
