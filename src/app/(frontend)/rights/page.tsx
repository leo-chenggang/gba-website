import Link from 'next/link'
import { cookies } from 'next/headers'
import prisma from '@/lib/prisma'
import { getOrgByCode, parseAllowedSkuIds } from '@/lib/org-theme'
import SmartSearch from '@/components/frontend/SmartSearch'
import LangSwitcher from '@/components/frontend/LangSwitcher'
import { OriginatorBadge, HkRegBadge } from '@/components/frontend/DrugTrustBadges'
import RightPackageInquiryForm from '@/components/frontend/RightPackageInquiryForm'

export const revalidate = 60

// 5 大病症场景元信息
const diseaseMeta: Record<string, { en: string; icon: string; desc: string }> = {
  '高尿酸/痛风': { en: 'GOUT / HYPERURICEMIA', icon: '🦴', desc: '降尿酸、防复发' },
  '高血压': { en: 'HYPERTENSION', icon: '❤️', desc: '平稳控压、护心脑' },
  '高血脂': { en: 'DYSLIPIDEMIA', icon: '🫀', desc: '强效降脂、防斑块' },
  '冠心病/抗栓': { en: 'ANTI-THROMBOSIS', icon: '💓', desc: '抗栓抗凝、防卒中' },
  '糖尿病': { en: 'DIABETES', icon: '🩸', desc: '控糖稳糖、护胰岛' },
}

export default async function RightsPage({ searchParams }: { searchParams: Promise<{ disease?: string }> }) {
  const { disease } = await searchParams
  const cookieStore = await cookies()
  const org = await getOrgByCode(cookieStore.get('org_code')?.value)
  const allowedSkuIds = parseAllowedSkuIds(org?.allowedSkuIds)
  const families = await prisma.drugFamily.findMany({
    where: { isActive: true },
    orderBy: { sortOrder: 'asc' },
    include: {
      skus: {
        where: { isActive: true, ...(allowedSkuIds ? { id: { in: allowedSkuIds } } : {}) },
        orderBy: { price: 'asc' },
      },
    },
  })

  const skuCount = families.reduce((n, f) => n + f.skus.length, 0)
  const displayFamilies = disease ? families.filter((f) => f.diseaseCategory === disease) : families

  // 智能找药数据
  const searchDrugs = families.map((f) => ({
    slug: f.slug,
    genericName: f.genericName,
    hkBrandName: f.hkBrandName,
    mainlandBrand: f.mainlandBrand,
    genericNameEn: f.genericNameEn,
    diseaseCategory: f.diseaseCategory,
    isOriginator: f.isOriginator,
    minPrice: f.skus.length ? Math.min(...f.skus.map((s) => s.price)) : 0,
  }))

  // 5 大病症分组（含 SKU 数与价格区间）
  const diseaseGroups = Array.from(new Set(families.map((f) => f.diseaseCategory))).map((cat) => {
    const fs = families.filter((f) => f.diseaseCategory === cat)
    const skus = fs.flatMap((f) => f.skus)
    const min = skus.length ? Math.min(...skus.map((s) => s.price)) : 0
    const max = skus.length ? Math.max(...skus.map((s) => s.price)) : 0
    return { cat, families: fs, skuCount: skus.length, min, max }
  })

  // 权益包分层说明
  const tiers = [
    { name: '基础包', en: 'BASIC', desc: '核心慢病药（2/3 个月）+ 随访管理', extra: '适合初体验', icon: '💊' },
    { name: '科技包', en: 'TECH', desc: '慢病药 + 乐普 ER1 心口贴 24h 动态心电', extra: '+ 居家心电闭环', icon: '🩺' },
    { name: '升级包', en: 'ANNUAL', desc: '核心慢病药（12 个月年包）+ 全年处方与随访', extra: '单价更优', icon: '📅' },
    { name: '升级+包', en: 'ANNUAL+', desc: '年包 + 膳食补充剂 / 港版 OTC', extra: '营养协同', icon: '🌿' },
  ]

  return (
    <div>
      {/* Hero + 智能找药 */}
      <section className="bg-gradient-to-br from-clinical-navy via-[#123a66] to-clinical-teal/80 text-white py-20 relative overflow-hidden">
        <div className="absolute right-[-120px] top-[-120px] w-[420px] h-[420px] rounded-full bg-[radial-gradient(circle,rgba(14,124,123,.3),transparent_70%)]" />
        <div className="absolute left-[-80px] bottom-[-120px] w-[300px] h-[300px] rounded-full bg-[radial-gradient(circle,rgba(29,78,216,.25),transparent_70%)]" />
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative">
          <div className="absolute top-0 right-4 sm:right-6 lg:right-8">
            <LangSwitcher />
          </div>
          <div className="text-center">
            <p className="text-sm font-bold tracking-[3px] text-[#7fd1cf] uppercase mb-4">香港慢病权益包频道</p>
            <h1 className="text-4xl md:text-5xl font-extrabold leading-tight max-w-4xl mx-auto">
              香港正规慢病药 · 全年处方随访 · <br className="hidden md:block" />
              穿戴式动态心电监测，一站式管理
            </h1>
            <p className="text-lg text-[#cfe0f2] mt-6 max-w-2xl mx-auto">
              11 大港版慢病药系列 · {skuCount} 款权益包 SKU · 原研/国际大厂品牌仿制透明标注，输入内地药名秒找港版对应包。
            </p>
          </div>

          {/* 智能找药 */}
          <div className="mt-10">
            <SmartSearch drugs={searchDrugs} />
            <p className="text-center text-xs text-[#a9c0d8] mt-3">
              试试输入：络活喜 · 立普妥 · 波立维 · 可定 · 格华止 · 倍博特 · 傲坦
            </p>
          </div>

          {/* 顶部 B 端切换入口 */}
          <div className="mt-10 flex justify-center">
            <Link href="/rights/b2b" className="group inline-flex items-center gap-2 border border-white/30 hover:border-white/70 bg-white/5 hover:bg-white/10 px-5 py-2.5 rounded-full text-sm transition-colors">
              <span className="text-[#7fd1cf]">🏢</span>
              <span className="text-[#e6eef7]">保险 / 银行 / 企业 EAP / 健康平台采购？</span>
              <span className="font-bold text-white group-hover:translate-x-1 transition-transform">进入机构选品中心 →</span>
            </Link>
          </div>
        </div>
      </section>

      {/* 5 大病症场景卡 */}
      <section className="py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <p className="text-sm font-bold tracking-[2px] text-clinical-teal uppercase">5 DISEASE CATEGORIES</p>
            <h2 className="text-3xl font-bold text-clinical-navy mt-2">五大慢病场景</h2>
            <p className="text-gray-500 mt-3">按病症直达，覆盖 57 款权益包 SKU。</p>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
            {diseaseGroups.map((g) => {
              const meta = diseaseMeta[g.cat] || { en: g.cat, icon: '💊', desc: '' }
              return (
                <Link
                  key={g.cat}
                  href={`/rights?disease=${encodeURIComponent(g.cat)}`}
                  className="group bg-white border border-gray-100 rounded-2xl p-6 text-center transition-all hover:border-clinical-teal hover:shadow-md"
                >
                  <div className="text-3xl mb-3">{meta.icon}</div>
                  <h3 className="text-base font-bold text-clinical-navy">{g.cat}</h3>
                  <p className="text-[10px] text-gray-400 tracking-wider mt-0.5">{meta.en}</p>
                  <p className="text-xs text-clinical-teal font-semibold mt-2">{g.skuCount} 款 SKU</p>
                  <p className="text-xs text-gray-500 mt-1">RMB {g.min.toLocaleString()} 起</p>
                  <p className="text-xs text-gray-400 mt-1.5 leading-snug">{g.families.map((f) => f.hkBrandName).join(' · ')}</p>
                </Link>
              )
            })}
          </div>
        </div>
      </section>

      {/* 11 大药品家族网格 */}
      <section className="py-20 bg-[#F6F8FA]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <p className="text-sm font-bold tracking-[2px] text-clinical-teal uppercase">11 DRUG FAMILIES</p>
            <h2 className="text-3xl font-bold text-clinical-navy mt-2">十一大港版慢病药系列</h2>
            <p className="text-gray-500 mt-3">原研 / 国际大厂品牌仿制透明标注，点击进入三阶配置器锁定你的权益包。</p>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
            {disease && (
              <p className="text-sm text-clinical-teal font-semibold mb-4">当前筛选病症：{disease}（{displayFamilies.length} 个药品系列）</p>
            )}
            {displayFamilies.map((f) => {
              const prices = f.skus.map((s) => s.price)
              const min = prices.length ? Math.min(...prices) : 0
              const max = prices.length ? Math.max(...prices) : 0
              return (
                <Link
                  key={f.id}
                  href={`/rights/${f.slug}`}
                  className="group bg-white border border-gray-100 rounded-2xl p-6 transition-all hover:border-clinical-teal hover:shadow-lg hover:-translate-y-0.5 flex flex-col"
                >
                  <div className="flex items-start justify-between gap-2 mb-3">
                    <OriginatorBadge isOriginator={f.isOriginator} />
                    <span className="text-[10px] text-gray-400 whitespace-nowrap">{f.skus.length} 款</span>
                  </div>
                  <h3 className="text-lg font-extrabold text-clinical-navy group-hover:text-clinical-teal transition-colors">{f.hkBrandName}</h3>
                  <p className="text-sm text-gray-600 mt-0.5">{f.genericName}</p>
                  {f.mainlandBrand && <p className="text-xs text-gray-400 mt-1">内地常用名：{f.mainlandBrand}</p>}
                  <div className="mt-3 flex items-center justify-between">
                    <HkRegBadge regNos={f.regNos} />
                  </div>
                  {f.dosageOptions && (
                    <p className="text-xs text-gray-500 mt-3">
                      规格：<span className="font-semibold text-clinical-navy tabular-nums">{f.dosageOptions.split(',').join(' / ')}</span>
                    </p>
                  )}
                  <div className="mt-auto pt-4 flex items-baseline gap-2">
                    <span className="text-lg font-extrabold text-clinical-teal">RMB {min.toLocaleString()}</span>
                    {max > min && <span className="text-xs text-gray-400">– {max.toLocaleString()}</span>}
                    <span className="text-xs text-gray-400">起</span>
                    <span className="ml-auto text-clinical-navy group-hover:translate-x-1 transition-transform text-sm font-semibold">→</span>
                  </div>
                </Link>
              )
            })}
          </div>
        </div>
      </section>

      {/* 权益包分层价值图解 */}
      <section className="py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <p className="text-sm font-bold tracking-[2px] text-clinical-teal uppercase">PACKAGE TIERS</p>
            <h2 className="text-3xl font-bold text-clinical-navy mt-2">权益包分层，10 秒看懂升级价值</h2>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-5">
            {tiers.map((t) => (
              <div key={t.name} className="bg-[#F6F8FA] border border-gray-100 rounded-2xl p-6">
                <div className="text-2xl mb-3">{t.icon}</div>
                <div className="flex items-center gap-2 mb-2">
                  <h3 className="text-lg font-extrabold text-clinical-navy">{t.name}</h3>
                  <span className="text-[10px] text-clinical-teal font-bold tracking-wider">{t.en}</span>
                </div>
                <p className="text-sm text-gray-600 leading-relaxed">{t.desc}</p>
                <p className="text-xs font-semibold text-clinical-teal mt-3">{t.extra}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 香港慢病服务闭环 4 步 */}
      <section className="py-20 bg-[#F6F8FA]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <p className="text-sm font-bold tracking-[2px] text-clinical-teal uppercase">CARE JOURNEY</p>
            <h2 className="text-3xl font-bold text-clinical-navy mt-2">香港慢病服务闭环</h2>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            {[
              ['01', '香港处方与审方', '12 个月年包涵盖一年期处方药品；续方管理费 RMB 100（1 年内不超过 5 次免视诊续方）。'],
              ['02', '规范配药交付', '按每日一次、一次一片标准周期配发；超量增购按医嘱自费。'],
              ['03', '依从性随访与科普', '续方到期提醒、协助提交续方申请、用药依从性随访与疾病科普。'],
              ['04', '居家心电科技闭环', '乐普 ER1 连续 24h 心电采集 → AI-ECG 初筛（1 分钟出报告）→ 人工复核 + 专家终审。'],
            ].map(([n, t, d]) => (
              <div key={n} className="bg-white rounded-xl p-6 border border-gray-100 relative">
                <div className="w-10 h-10 rounded-full bg-clinical-teal text-white font-bold flex items-center justify-center mb-4 text-sm">{n}</div>
                <h3 className="text-base font-bold text-clinical-navy">{t}</h3>
                <p className="text-sm text-gray-600 mt-2 leading-relaxed">{d}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 意向登记 */}
      <section className="py-20 bg-white">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-10">
            <p className="text-sm font-bold tracking-[2px] text-clinical-teal uppercase">预约申领</p>
            <h2 className="text-3xl font-bold text-clinical-navy mt-2">香港处方申领与服务意向登记</h2>
            <p className="text-gray-500 mt-3">本页为服务介绍与信息登记，不提供诊疗、开方、售药及支付功能；留下意向，服务专员将在 1 个工作日内与您联系。</p>
          </div>
          <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-8">
            <RightPackageInquiryForm />
          </div>
        </div>
      </section>

      {/* 合规披露 */}
      <div className="bg-[#F6F8FA] border-t border-gray-100 py-8">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-xs text-gray-500 space-y-1.5">
          <p>© 2026 大灣區生命科技有限公司（GBA Life Science）。處方藥須經醫生復診評估後憑處方、實名購買，僅限患者本人自用，不得轉售、不得代購。</p>
          <p>包內「膳食補充組合」為保健食品，不是藥物，不能代替藥物治療疾病；請按標籤說明食用。本頁為權益包內容說明，不構成診療建議或療效承諾；具體價格、權益與期限以正式服務協議為準。</p>
          <p>本服務僅承接常見病、慢性病復診與隨訪，不適用於首診及急危重症；如有急性不適，請立即線下就醫。</p>
        </div>
      </div>
    </div>
  )
}
