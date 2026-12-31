import Link from 'next/link'
import { notFound } from 'next/navigation'
import { cookies } from 'next/headers'
import type { Metadata } from 'next'
import prisma from '@/lib/prisma'
import { getOrgByCode, parseAllowedSkuIds } from '@/lib/org-theme'
import { buildAlternates, excerpt } from '@/lib/seo/metadata'
import JsonLd from '@/components/seo/JsonLd'
import ClinicalInfoTabs from '@/components/frontend/ClinicalInfoTabs'
import LangSwitcher from '@/components/frontend/LangSwitcher'
import RightsHero from '@/components/frontend/RightsHero'
import VisualPackingList, { type PackItem } from '@/components/frontend/VisualPackingList'
import {
  OriginatorBadge,
  SpecWarningBar,
  BlackBoxBar,
} from '@/components/frontend/DrugTrustBadges'
import SkuAskChips from '@/components/pharmacy/SkuAskChips'
import { CoBrandBadge } from '@/components/cobrand/CoBrandBadge'

export const revalidate = 60

// 06 §一/§五：动态 generateMetadata + Drug/Product JSON-LD（GEO 关键）
export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params
  const family = await prisma.drugFamily.findUnique({
    where: { slug },
    select: {
      isActive: true,
      genericName: true,
      hkBrandName: true,
      mainlandBrand: true,
      diseaseCategory: true,
      indication: true,
      hkRegNoStatus: true,
      regNos: true,
      legalClass: true,
      isOriginator: true,
      imageUrl: true,
    },
  })
  if (!family || !family.isActive) {
    return { title: '权益包方案 | 港壹医' }
  }

  const verified = family.hkRegNoStatus === 'VERIFIED'
  const desc = excerpt(
    `${family.genericName}（${family.hkBrandName}）跨境慢病权益包。${family.indication ? `适应症：${family.indication}。` : ''}${verified && family.regNos ? `香港注册号 ${family.regNos} 已核验。` : ''}`,
    155,
  )

  return {
    title: `${family.genericName} 权益包方案 - 港版 ${family.hkBrandName} | 港壹医`,
    description: desc,
    alternates: buildAlternates(`/rights/${slug}`),
    openGraph: {
      title: `${family.hkBrandName} 权益包方案 | 港壹医`,
      description: desc,
      images: family.imageUrl ? [family.imageUrl] : undefined,
    },
  }
}

// 乐普 ER1 心口贴固定信息（xmm-015 第四章）
const er1 = {
  name: '乐普心安宝 ER1 心口贴',
  regNo: '粤械注准 20202071404',
  params: ['18g 轻巧机身', 'IP22 防水', '>72h 续航', '24h 连续单导联心电'],
  flow: '蓝牙连乐普健康 App → AI-ECG 识别 16 大类 98 种心电异常（1 分钟初筛）→ 人工复核 + 专家终审解读',
  note: '皮肤破损 / 植入起搏器或 ICD 患者佩戴前须询专科医生',
}

// 膳食补充剂固定信息（xmm-015 第四章）
const supplementInfo: Record<string, { brand: string; spec: string; comp: string; note?: string; warn?: boolean }> = {
  'iSDG纳豆生活4000FU': { brand: 'iSDG · 日本原装进口', spec: '每盒 60 粒 · 每 2 粒纳豆激酶 4000FU', comp: '去嘌呤及维生素 K2 的纳豆激酶，心血管健康膳食补充', note: '膳食补充剂不替代处方药物' },
  'Enerlab超心力胶囊': { brand: 'Enerlab · 跨境', spec: '软胶囊剂型', comp: '亚麻籽油 + 红曲 + 纳豆激酶 + 卵磷脂 + 辅酶 Q10 + 苦荞', note: '含红曲（莫纳可林K=洛伐他汀），与他汀联用有重复用药风险', warn: true },
  'Activitae山楂果': { brand: 'Activitae · 跨境', spec: '植物萃取胶囊', comp: '100% 山楂果萃取（山楂黄酮）', note: '与利伐沙班存在中度出血相互作用，联用须询医生', warn: true },
}

// 港版 OTC 固定信息
const otcInfo: Record<string, { regNo: string; comp: string; note: string }> = {
  '幸福伤风素12片': { regNo: 'HK-68716', comp: '对乙酰氨基酚 500mg + 去氧肾上腺素 5mg + 咖啡因 25mg', note: '无嗜睡、无阿司匹林；房颤 / 高血压患者慎用' },
}

export default async function DrugFamilyDetailPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params
  const cookieStore = await cookies()
  const org = await getOrgByCode(cookieStore.get('org_code')?.value)
  const allowedSkuIds = parseAllowedSkuIds(org?.allowedSkuIds)
  const family = await prisma.drugFamily.findUnique({
    where: { slug },
    include: {
      skus: {
        where: { isActive: true, ...(allowedSkuIds ? { id: { in: allowedSkuIds } } : {}) },
        orderBy: { price: 'asc' },
      },
    },
  })
  if (!family || !family.isActive) notFound()

  const prices = family.skus.map((s) => s.price)
  const minPrice = prices.length ? Math.min(...prices) : 0
  const maxPrice = prices.length ? Math.max(...prices) : 0

  // 该家族 SKU 用到的配套产品
  const hasEr1 = family.skus.some((s) => s.hasEr1)
  const supps = Array.from(new Set(family.skus.map((s) => s.supplement).filter(Boolean))) as string[]
  const otcs = Array.from(new Set(family.skus.map((s) => s.otc).filter(Boolean))) as string[]

  // 可视化实物配对清单
  const packItems: PackItem[] = [
    { name: family.hkBrandName, imageUrl: family.imageUrl, hkRegNo: family.regNos?.split(',')[0] || undefined, category: 'rx', count: '处方核心' },
    ...(hasEr1 ? [{ name: er1.name, hkRegNo: er1.regNo, category: 'device', count: '选配' } as PackItem] : []),
    ...supps.map((s) => ({ name: s, category: 'supplement', count: '膳食补充' } as PackItem)),
    ...otcs.map((o) => ({ name: o, category: 'otc', hkRegNo: otcInfo[o.split('×')[0]]?.regNo, count: 'OTC' } as PackItem)),
  ]

  // 关联的其他家族（同病症，用于交叉推荐）
  const related = await prisma.drugFamily.findMany({
    where: { isActive: true, diseaseCategory: family.diseaseCategory, slug: { not: slug } },
    orderBy: { sortOrder: 'asc' },
    take: 3,
  })

  return (
    <div>
      {/* Hero + 三阶配置器 */}
      <section className="bg-gradient-to-br from-clinical-navy via-[#123a66] to-clinical-teal/70 text-white py-14">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between">
            <Link href="/rights" className="text-sm text-[#a9c0d8] hover:text-white transition-colors">← 返回权益包频道</Link>
            <LangSwitcher />
          </div>

          <CoBrandBadge variant="hero" className="mb-3" />
          <RightsHero
            family={family}
            skus={family.skus.map((s) => ({
              id: s.id,
              code: s.code,
              dosage: s.dosage,
              period: s.period,
              tier: s.tier,
              drugCount: s.drugCount,
              supplement: s.supplement,
              otc: s.otc,
              hasEr1: s.hasEr1,
              price: s.price,
            }))}
            er1={er1}
            supps={supps}
            otcs={otcs}
            minPrice={minPrice}
            maxPrice={maxPrice}
          />
        </div>
      </section>

      {/* 可视化实物配对清单 */}
      <section className="bg-white py-6">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <VisualPackingList items={packItems} total={packItems.length} />
        </div>
      </section>

      {/* 规格差异 / 黑框警示 */}
      {(family.specWarning || family.blackBox) && (
        <section className="py-8 bg-white">
          <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 space-y-4">
            <BlackBoxBar warning={family.blackBox} />
            <SpecWarningBar warning={family.specWarning} />
          </div>
        </section>
      )}

      {/* 上下文快捷提问芯片（不跳转，唤起 AI 协作抽屉） */}
      <section className="py-6 bg-white border-t border-gray-50">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <p className="text-xs font-bold text-clinical-navy mb-3">还想了解？直接问港壹医药学协作</p>
          <SkuAskChips
            drugFamilyId={family.id}
            hkBrandName={family.hkBrandName}
            genericName={family.genericName}
            mainlandBrand={family.mainlandBrand}
          />
        </div>
      </section>

      {/* 资质与素材（§7.2 内容校准） */}
      {(family.specDetail || family.coaNote || family.slaNote || family.processImageUrl) && (
        <section className="py-12 bg-white">
          <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="text-center mb-8">
              <p className="text-sm font-bold tracking-[2px] text-clinical-teal uppercase">QUALITY & MATERIALS</p>
              <h2 className="text-2xl font-bold text-clinical-navy mt-2">资质与工艺素材</h2>
            </div>
            <div className="grid md:grid-cols-2 gap-5">
              {family.processImageUrl && (
                <div className="bg-[#F6F8FA] rounded-2xl overflow-hidden border border-gray-100">
                  <img src={family.processImageUrl} alt="工艺原理简图" className="w-full h-auto" />
                  <p className="px-4 py-3 text-xs text-gray-500">工艺原理简图</p>
                </div>
              )}
              <div className="space-y-3">
                {family.specDetail && (
                  <div className="bg-[#F6F8FA] border border-gray-100 rounded-xl p-4">
                    <p className="text-xs font-bold text-clinical-navy mb-1">每粒毫克数 / 全成分标签</p>
                    <p className="text-sm text-gray-600 leading-relaxed">{family.specDetail}</p>
                  </div>
                )}
                {family.coaNote && (
                  <div className="bg-[#F6F8FA] border border-gray-100 rounded-xl p-4">
                    <p className="text-xs font-bold text-clinical-navy mb-1">批次 COA 资质</p>
                    <p className="text-sm text-gray-600 leading-relaxed">{family.coaNote}</p>
                  </div>
                )}
                {family.slaNote && (
                  <div className="bg-[#F6F8FA] border border-gray-100 rounded-xl p-4">
                    <p className="text-xs font-bold text-clinical-navy mb-1">服务时效 SLA</p>
                    <p className="text-sm text-gray-600 leading-relaxed">{family.slaNote}</p>
                  </div>
                )}
              </div>
            </div>
          </div>
        </section>
      )}

      {/* 6 大医学信息 tab */}
      <section className="py-14 bg-[#F6F8FA]">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-8">
            <p className="text-sm font-bold tracking-[2px] text-clinical-teal uppercase">CLINICAL KNOWLEDGE HUB</p>
            <h2 className="text-2xl font-bold text-clinical-navy mt-2">六大标准化医学信息</h2>
          </div>
          <ClinicalInfoTabs
            info={{
              identity: family.identity,
              formulation: family.formulation,
              indication: family.indication,
              usage: family.usage,
              adverse: family.adverse,
              interaction: family.interaction,
              blackBox: family.blackBox,
              specWarning: family.specWarning,
              storageTemp: family.storageTemp,
              techSelling: family.techSelling,
            }}
          />
        </div>
      </section>

      {/* 配套产品卡 */}
      {(hasEr1 || supps.length > 0 || otcs.length > 0) && (
        <section className="py-14 bg-white">
          <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="text-center mb-8">
              <p className="text-sm font-bold tracking-[2px] text-clinical-teal uppercase">BUNDLED PRODUCTS</p>
              <h2 className="text-2xl font-bold text-clinical-navy mt-2">配套硬件与膳食补充剂</h2>
            </div>
            <div className="grid md:grid-cols-2 gap-5">
              {hasEr1 && (
                <div className="bg-clinical-navy/3 border border-clinical-teal/20 rounded-2xl p-6">
                  <div className="flex items-center gap-2 mb-3">
                    <span className="text-2xl">🩺</span>
                    <h3 className="text-lg font-extrabold text-clinical-navy">{er1.name}</h3>
                  </div>
                  <div className="flex flex-wrap gap-2 mb-3">
                    <span className="text-xs font-bold text-clinical-teal bg-clinical-teal/10 px-2 py-1 rounded">{er1.regNo}</span>
                    {er1.params.map((p) => (
                      <span key={p} className="text-xs text-gray-600 bg-gray-100 px-2 py-1 rounded tabular-nums">{p}</span>
                    ))}
                  </div>
                  <div className="space-y-2">
                    {[
                      { n: '1', t: '佩戴监测', d: '蓝牙连乐普健康 App，24h 连续单导联心电' },
                      { n: '2', t: 'AI 初筛', d: 'AI-ECG 识别 16 大类 98 种心电异常，1 分钟出结果' },
                      { n: '3', t: '专家解读', d: '人工复核 + 专家终审解读报告' },
                    ].map((s) => (
                      <div key={s.n} className="flex items-start gap-2">
                        <span className="w-5 h-5 rounded-full bg-clinical-teal text-white text-xs font-bold flex items-center justify-center shrink-0 mt-0.5">{s.n}</span>
                        <p className="text-sm text-gray-600 leading-relaxed"><span className="font-semibold text-clinical-navy">{s.t}：</span>{s.d}</p>
                      </div>
                    ))}
                  </div>
                  <p className="text-xs text-status-warn mt-3">⚠ {er1.note}</p>
                </div>
              )}

              {supps.map((s) => {
                const key = s.replace('×12瓶', '').replace('×', '')
                const info = supplementInfo[s] || supplementInfo[s.split('×')[0]] || { brand: s, comp: '膳食补充剂（详见说明书）' }
                return (
                  <div key={s} className={`border rounded-2xl p-6 ${info.warn ? 'border-status-warn/40 bg-[#FEF3C7]/30' : 'border-gray-100 bg-[#F6F8FA]'}`}>
                    <div className="flex items-center gap-2 mb-2">
                      <span className="text-2xl">🌿</span>
                      <h3 className="text-lg font-extrabold text-clinical-navy">{s}</h3>
                    </div>
                    <p className="text-xs text-gray-500 mb-1">{info.brand}</p>
                    <p className="text-xs text-gray-400 mb-2 tabular-nums">{info.spec}</p>
                    <p className="text-sm text-gray-600 leading-relaxed">{info.comp}</p>
                    {info.note && (
                      <p className={`text-xs mt-3 ${info.warn ? 'text-status-warn font-semibold' : 'text-gray-400'}`}>
                        {info.warn ? '⚠ ' : '· '}{info.note}
                      </p>
                    )}
                    <p className="text-xs text-gray-400 mt-2">膳食补充剂不替代处方药物，请按标签说明食用。</p>
                  </div>
                )
              })}

              {otcs.map((o) => {
                const info = otcInfo[o.split('×')[0]] || otcInfo[o]
                return (
                  <div key={o} className="border border-gray-100 bg-[#EFF6FF] rounded-2xl p-6">
                    <div className="flex items-center gap-2 mb-2">
                      <span className="text-2xl">💊</span>
                      <h3 className="text-lg font-extrabold text-clinical-navy">{o}</h3>
                    </div>
                    {info && (
                      <>
                        <span className="inline-block text-xs font-bold text-status-info bg-white px-2 py-1 rounded mb-2 tabular-nums">香港注册号 {info.regNo}</span>
                        <p className="text-sm text-gray-600 leading-relaxed">{info.comp}</p>
                        <p className="text-xs text-status-warn mt-3">⚠ {info.note}</p>
                      </>
                    )}
                  </div>
                )
              })}
            </div>
          </div>
        </section>
      )}

      {/* 同病症其他药品 */}
      {related.length > 0 && (
        <section className="py-14 bg-[#F6F8FA]">
          <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
            <h2 className="text-xl font-bold text-clinical-navy mb-6">同病症 · 其他药品家族</h2>
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {related.map((r) => (
                <Link key={r.id} href={`/rights/${r.slug}`} className="bg-white border border-gray-100 rounded-xl p-5 hover:border-clinical-teal transition-colors">
                  <OriginatorBadge isOriginator={r.isOriginator} className="mb-2" />
                  <h3 className="font-bold text-clinical-navy">{r.hkBrandName}</h3>
                  <p className="text-sm text-gray-500">{r.genericName}</p>
                </Link>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* CTA */}
      <section className="py-14 bg-gradient-to-br from-clinical-navy to-clinical-teal text-white">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h2 className="text-2xl font-bold">预约香港处方申领</h2>
          <p className="text-[#cfe0f2] mt-3">选定权益包后，留下服务意向，香港医生视频复诊评估后凭方配药。</p>
          <div className="mt-8 flex flex-wrap justify-center gap-3">
            <Link href="/rights#inquiry" className="inline-block px-8 py-3 bg-white text-clinical-navy font-bold rounded-xl hover:bg-[#F6F8FA] transition-colors">
              预约申领
            </Link>
            <Link href="/rights/b2b" className="inline-block px-8 py-3 border border-white/40 text-white font-semibold rounded-xl hover:bg-white/10 transition-colors">
              机构采购通道 →
            </Link>
          </div>
        </div>
      </section>
    </div>
  )
}
