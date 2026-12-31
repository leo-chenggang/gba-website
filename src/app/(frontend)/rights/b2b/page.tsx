import Link from 'next/link'
import prisma from '@/lib/prisma'
import SkuFilterTable from '@/components/frontend/SkuFilterTable'
import LangSwitcher from '@/components/frontend/LangSwitcher'
import B2bCustomizer from '@/components/frontend/B2bCustomizer'

export const revalidate = 60

// 客群场景与预算梯度（对齐设计方案 §5.1）
const scenarios = [
  {
    title: '高频获客与基础慢病关怀',
    en: 'ACQUISITION',
    range: 'RMB 399 – 1,699',
    desc: '2/3 个月基础包、基础+包，适合保险获客、银行普惠、企业员工基础健康关怀。',
    examples: '格华止基础包（399）· 阿司匹林基础包（499）· 非布司他基础包（599）· 拜新同/奥美沙坦/氨氯地平/利伐沙班基础包（1,099–1,699）',
    icon: '🎯',
  },
  {
    title: '中高端增值与科技闭环权益',
    en: 'TECH ENABLED',
    range: 'RMB 2,199 – 4,599',
    desc: '3 个月科技包 / 科技+包（含乐普 ER1 心口贴），居家心电科技闭环，差异化卖点突出。',
    examples: '利伐沙班科技包（2,199–2,599）· 拜新同/奥美沙坦/氨氯地平/益可服科技包（2,799–3,199）· 氯吡格雷科技包（4,599）',
    icon: '🩺',
  },
  {
    title: '高净值客户年度慢病管家',
    en: 'PRIVATE WEALTH',
    range: 'RMB 4,999 – 15,299',
    desc: '12 个月升级包 / 升级+包 / 升级科技+包，全年处方随访，私人医疗管家体验。',
    examples: '降压/降脂/抗栓 12 个月升级年包（4,999–12,099）· 瑞舒伐他汀/阿托伐他汀/利伐沙班升级+与升级科技+包（8,899–15,299）',
    icon: '💎',
  },
]

// 三道临床风控防线（对齐设计方案 §5.3）
const guardrails = [
  { n: '01', t: '处方前置筛查', d: '5 项数字化智能问卷自动拦截高危禁忌（妊娠、肾功、药物相互作用、出血风险）。' },
  { n: '02', t: '香港医生与药剂师双审', d: '高剂量套餐（瑞舒伐他汀 20mg、氨氯地平 10mg）及规格差异药（益可服 160mg/5mg）强制复核既往耐受史。' },
  { n: '03', t: '组合安全优化与备选池替换', d: '对含红曲/纳豆激酶/山楂果组合启用医学提示机制，30 款备选膳食补充剂库（如单纯辅酶 Q10）支持定制替换。' },
]

// 交付保障（对齐设计方案 §5.4）
const delivery = [
  { t: '处方与续方 SLA', d: '一年期权益包含处方配药机制、≤5 次免视诊续方管理；按「每日一次、一次一片」测算边界。' },
  { t: '储存温控与效期', d: '受控室温 20–25℃ 或 30℃ 以下避光防潮密封；香港药房正货溯源保障。' },
  { t: '智能硬件与报告解读', d: '乐普 ER1 硬件质保、App 绑定指引，AI-ECG 初筛 + 专家终审解读服务衔接标准。' },
]

// 5 项智能用药安全自测引擎（与 C 端 SafetyCheckDrawer 联动，对齐设计方案 §4.2 模块 E）
const safetyChecks = [
  { id: 'pregnancy', severity: 'block', title: '妊娠筛查', triggers: '奥美沙坦 / 缬沙坦氨氯地平（ARB）', question: '育龄女性近期是否妊娠或有备孕计划？命中即红色强阻断（FDA 胎儿毒性禁用），引导联系医生更换方案。' },
  { id: 'kidney', severity: 'review', title: '肾功能筛查', triggers: '格华止 XR / 利伐沙班', question: '近期体检肾功能（eGFR/CrCl）是否低于安全阈值或未知？命中标记「审方重点核查肾功能」，引导上传化验单。' },
  { id: 'omeprazole', severity: 'warn', title: '胃药联用筛查', triggers: '硫酸氢氯吡格雷（柏域斯）', question: '是否同时服用奥美拉唑/埃索美拉唑？命中琥珀警告（抑制 CYP2C19 降低抗血小板疗效），提示换用泮托拉唑。' },
  { id: 'cv', severity: 'review', title: '心血管病史筛查', triggers: '非布司他（Sandoz 80mg）', question: '是否有心梗/脑卒中/不稳定心绞痛病史或首次降尿酸？命中标记「心血管病史及 40mg 起始剂量评估」。' },
  { id: 'anticoag', severity: 'block', title: '红曲/抗凝联用筛查', triggers: '他汀 / 利伐沙班升级+包', question: '是否联用含红曲产品或抗凝/抗血小板药？命中高危阻断默认捆绑，切换纯药升级包 / 单纯辅酶 Q10。' },
]

const severityMeta: Record<string, { icon: string; label: string; cls: string }> = {
  block: { icon: '🔴', label: '强阻断', cls: 'bg-[#FDECEA] text-status-danger' },
  warn: { icon: '🟡', label: '交互警告', cls: 'bg-[#FEF3C7] text-status-warn' },
  review: { icon: '🟠', label: '标记审方', cls: 'bg-[#EFF6FF] text-status-info' },
}

export default async function B2bRightsPage() {
  const skus = await prisma.rightsSku.findMany({
    where: { isActive: true },
    orderBy: [{ drugFamily: { sortOrder: 'asc' } }, { price: 'asc' }],
    include: {
      drugFamily: {
        select: {
          slug: true, hkBrandName: true, genericName: true, mainlandBrand: true,
          diseaseCategory: true, isOriginator: true, regNos: true,
          imageUrl: true, dosageForm: true, legalClass: true,
        },
      },
    },
  })

  return (
    <div>
      {/* Hero */}
      <section className="bg-gradient-to-br from-clinical-navy via-[#123a66] to-clinical-teal text-white py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between">
            <Link href="/rights" className="text-sm text-[#a9c0d8] hover:text-white transition-colors">← 返回消费者版</Link>
            <LangSwitcher />
          </div>
          <p className="text-sm font-bold tracking-[3px] text-[#7fd1cf] uppercase mt-6">B2B SELECTION CENTER</p>
          <h1 className="text-4xl md:text-5xl font-extrabold mt-2">机构采购与合作通道</h1>
          <p className="text-lg text-[#cfe0f2] mt-4 max-w-3xl">
            面向保险、银行私行、企业 EAP、健康平台的批量选品、客群匹配、风控背书与高效立项工作台。
            本页不含任何内部结算或分成条款。
          </p>
          <div className="flex flex-wrap gap-3 mt-6">
            <span className="border border-white/25 px-4 py-1.5 rounded-full text-sm">57 款 SKU 全量可筛选</span>
            <span className="border border-white/25 px-4 py-1.5 rounded-full text-sm">三道临床风控防线</span>
            <span className="border border-white/25 px-4 py-1.5 rounded-full text-sm">标准化交付 SLA</span>
          </div>
        </div>
      </section>

      {/* 客群场景与预算梯度看板 */}
      <section className="py-16 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-10">
            <p className="text-sm font-bold tracking-[2px] text-clinical-teal uppercase">SCENARIO MATCHER</p>
            <h2 className="text-3xl font-bold text-clinical-navy mt-2">客群场景与预算梯度选品看板</h2>
          </div>
          <div className="grid md:grid-cols-3 gap-5">
            {scenarios.map((s) => (
              <div key={s.title} className="bg-white border border-gray-100 rounded-2xl p-6 shadow-sm">
                <div className="text-3xl mb-3">{s.icon}</div>
                <div className="flex items-center gap-2 mb-2">
                  <h3 className="text-lg font-extrabold text-clinical-navy">{s.title}</h3>
                  <span className="text-[10px] text-clinical-teal font-bold tracking-wider">{s.en}</span>
                </div>
                <p className="text-sm font-bold text-clinical-teal mb-2">{s.range}</p>
                <p className="text-sm text-gray-600 leading-relaxed mb-3">{s.desc}</p>
                <p className="text-xs text-gray-500 leading-relaxed">{s.examples}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 57 款 SKU 筛选表 */}
      <section className="py-16 bg-[#F6F8FA]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-8">
            <p className="text-sm font-bold tracking-[2px] text-clinical-teal uppercase">SKU MATRIX</p>
            <h2 className="text-3xl font-bold text-clinical-navy mt-2">全量 57 款 SKU 多维筛选表</h2>
            <p className="text-gray-500 mt-3">按病症 / 原研仿制 / 周期 / 心口贴 / 价位段多维筛选，点击「医学档案」查看完整药学信息。</p>
          </div>
          <SkuFilterTable
            skus={skus.map((s) => ({
              id: s.id, code: s.code, dosage: s.dosage, period: s.period, tier: s.tier,
              drugCount: s.drugCount, supplement: s.supplement, otc: s.otc, hasEr1: s.hasEr1,
              price: s.price, b2bTag: s.b2bTag, family: s.drugFamily,
              customCoverUrl: s.customCoverUrl, imageDisplayMode: s.imageDisplayMode,
            }))}
          />
        </div>
      </section>

      {/* 临床风控中心 */}
      <section className="py-16 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-10">
            <p className="text-sm font-bold tracking-[2px] text-clinical-teal uppercase">CLINICAL GOVERNANCE</p>
            <h2 className="text-3xl font-bold text-clinical-navy mt-2">临床风控与客诉防控透明中心</h2>
            <p className="text-gray-500 mt-3">将终端客户用药安全与客诉风险防控前置为平台核心竞争壁垒。</p>
          </div>
          <div className="grid md:grid-cols-3 gap-5">
            {guardrails.map((g) => (
              <div key={g.n} className="bg-[#F6F8FA] border border-gray-100 rounded-2xl p-6">
                <div className="w-10 h-10 rounded-full bg-clinical-teal text-white font-bold flex items-center justify-center mb-4 text-sm">{g.n}</div>
                <h3 className="text-base font-bold text-clinical-navy mb-2">{g.t}</h3>
                <p className="text-sm text-gray-600 leading-relaxed">{g.d}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 5 项智能安全自测引擎（与 C 端联动） */}
      <section className="py-16 bg-[#F6F8FA]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-10">
            <p className="text-sm font-bold tracking-[2px] text-clinical-teal uppercase">SAFETY GUARDRAIL ENGINE</p>
            <h2 className="text-3xl font-bold text-clinical-navy mt-2">5 项智能用药安全自测引擎</h2>
            <p className="text-gray-500 mt-3">与 C 端「预约香港处方申领」实时联动，命中高危即前端拦截，为机构采购方提供客户用药安全的可解释背书。</p>
          </div>
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-5">
            {safetyChecks.map((c) => {
              const m = severityMeta[c.severity]
              return (
                <div key={c.id} className="bg-white border border-gray-100 rounded-2xl p-6">
                  <div className="flex items-center justify-between mb-3">
                    <h3 className="text-base font-bold text-clinical-navy">{c.title}</h3>
                    <span className={`inline-flex items-center gap-1 text-xs font-bold px-2 py-1 rounded-full ${m.cls}`}>{m.icon} {m.label}</span>
                  </div>
                  <p className="text-xs text-gray-400 mb-2">触发范围：{c.triggers}</p>
                  <p className="text-sm text-gray-600 leading-relaxed">{c.question}</p>
                </div>
              )
            })}
          </div>
        </div>
      </section>

      {/* B 端定制权益包配置器（P2） */}
      <section className="py-16 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-10">
            <p className="text-sm font-bold tracking-[2px] text-clinical-teal uppercase">CUSTOM CONFIGURATOR</p>
            <h2 className="text-3xl font-bold text-clinical-navy mt-2">专属定制权益包配置器</h2>
            <p className="text-gray-500 mt-3">为保险 / 银行 / 企业定制专属包，支持 30 款备选膳食补充剂替换，一键切换安全组合。</p>
          </div>
          <B2bCustomizer
            skus={skus.map((s) => ({
              id: s.id, code: s.code, dosage: s.dosage, period: s.period, tier: s.tier,
              supplement: s.supplement, hasEr1: s.hasEr1, price: s.price,
              family: { hkBrandName: s.drugFamily.hkBrandName, genericName: s.drugFamily.genericName },
            }))}
          />
        </div>
      </section>

      {/* 标准化交付面板 */}
      <section className="py-16 bg-[#F6F8FA]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-10">
            <p className="text-sm font-bold tracking-[2px] text-clinical-teal uppercase">DELIVERY SLA</p>
            <h2 className="text-3xl font-bold text-clinical-navy mt-2">标准化医疗服务与供应链保障</h2>
          </div>
          <div className="grid md:grid-cols-3 gap-5">
            {delivery.map((d) => (
              <div key={d.t} className="bg-white border border-gray-100 rounded-2xl p-6">
                <h3 className="text-base font-bold text-clinical-navy mb-2">✓ {d.t}</h3>
                <p className="text-sm text-gray-600 leading-relaxed">{d.d}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 商务对接 */}
      <section className="py-16 bg-gradient-to-br from-clinical-navy to-clinical-teal text-white">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h2 className="text-2xl font-bold">定制采购与系统对接预约</h2>
          <p className="text-[#cfe0f2] mt-3">
            提供机构类型、预估客群规模、偏好病症与价位段、对接方式（官网专属兑换码 / H5 嵌入 / API 对接），香港商务团队直连。
          </p>
          <div className="mt-8 flex flex-wrap justify-center gap-3">
            <Link href="/contact" className="inline-block px-8 py-3 bg-white text-clinical-navy font-bold rounded-xl hover:bg-[#F6F8FA] transition-colors">
              预约商务对接
            </Link>
            <Link href="/rights/b2b/api" className="inline-block px-8 py-3 border border-white/40 text-white font-semibold rounded-xl hover:bg-white/10 transition-colors">
              API 对接文档中心 →
            </Link>
            <Link href="/rights/redeem" className="inline-block px-8 py-3 border border-white/40 text-white font-semibold rounded-xl hover:bg-white/10 transition-colors">
              体验兑换通道 →
            </Link>
          </div>
        </div>
      </section>
    </div>
  )
}
