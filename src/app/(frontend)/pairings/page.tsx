export const revalidate = 600

import type { Metadata } from 'next'
import prisma from '@/lib/prisma'
import PageBanner from '@/components/frontend/PageBanner'
import { buildAlternates } from '@/lib/seo/metadata'

// 06 §一：静态 metadata + canonical/hreflang
export const metadata: Metadata = {
  title: '处方药与营养素配对指南 | 港壹医',
  alternates: buildAlternates('/pairings'),
}

interface Pairing {
  id: number
  topic: string
  subTopic: string | null
  drugBrand: string
  drugName: string
  regNo: string | null
  activeIngredient: string | null
  genericName: string | null
  dosage: string | null
  level: string
  risks: string | null
  supplementSpeed: string | null
  supplementIsdg: string | null
}

export default async function PairingsPage() {
  const items = await prisma.drugSupplementPairing.findMany({
    where: { isActive: true },
    orderBy: [{ topic: 'asc' }, { sortOrder: 'asc' }],
  })

  // 按主题分组
  const topics: { topic: string; items: Pairing[] }[] = []
  for (const item of items) {
    const last = topics[topics.length - 1]
    if (last && last.topic === item.topic) {
      last.items.push(item)
    } else {
      topics.push({ topic: item.topic, items: [item] })
    }
  }

  return (
    <div>
      <PageBanner title="处方药·保健品配对" subtitle="Drug & Supplement Pairing Guide" />

      {/* 说明 */}
      <section className="py-10 bg-[#F4F7FB]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <p className="text-sm text-gray-600 leading-relaxed max-w-4xl">
            以下为香港注册处方药与保健品的配搭参考，按健康主题分类。配搭仅为产品信息整理，
            不构成医疗建议；处方药须经医生评估后凭处方购买，保健品请按产品说明食用。
          </p>
        </div>
      </section>

      {/* 主题锚点导航 */}
      <section className="sticky top-0 z-10 bg-white/90 backdrop-blur border-b border-gray-100">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3 flex flex-wrap gap-2">
          {topics.map((t) => (
            <a
              key={t.topic}
              href={`#${t.topic}`}
              className="px-3 py-1.5 rounded-full text-xs font-medium text-[var(--brand-navy)] bg-white border border-gray-200 hover:border-[var(--brand-gold)] hover:text-[var(--brand-gold)] transition-colors"
            >
              {t.topic}
            </a>
          ))}
        </div>
      </section>

      {/* 各主题分组 */}
      {topics.map((group) => (
        <section key={group.topic} id={group.topic} className="py-12">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <h2 className="text-2xl font-bold text-[var(--brand-navy)] mb-6 flex items-center gap-2">
              <span className="w-1 h-6 bg-[var(--brand-gold)] rounded-full"></span>
              {group.topic}
            </h2>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
              {group.items.map((p) => (
                <div
                  key={p.id}
                  className="bg-white rounded-xl border border-gray-100 shadow-sm hover:shadow-md transition-shadow p-5"
                >
                  {/* 处方药 */}
                  <div className="mb-4">
                    <div className="flex items-center justify-between mb-1">
                      <span className="text-xs font-semibold text-[var(--brand-navy)] bg-[var(--brand-navy)]/5 px-2 py-0.5 rounded">
                        处方药
                      </span>
                      {p.level && (
                        <span className="text-[10px] text-gray-400">{p.level}</span>
                      )}
                    </div>
                    <p className="font-semibold text-[var(--brand-navy)]">{p.drugBrand}</p>
                    {p.genericName && (
                      <p className="text-xs text-gray-500 mt-0.5">内地通用名：{p.genericName}</p>
                    )}
                    {p.drugName && (
                      <p className="text-xs text-gray-400 mt-0.5">{p.drugName}</p>
                    )}
                    <div className="flex flex-wrap gap-1.5 mt-2">
                      {p.dosage && (
                        <span className="text-[11px] bg-gray-100 text-gray-600 px-1.5 py-0.5 rounded">{p.dosage}</span>
                      )}
                      {p.activeIngredient && (
                        <span className="text-[11px] bg-gray-100 text-gray-600 px-1.5 py-0.5 rounded">{p.activeIngredient}</span>
                      )}
                      {p.regNo && (
                        <span className="text-[11px] bg-[var(--brand-navy)]/5 text-[var(--brand-navy)] px-1.5 py-0.5 rounded">注册号 {p.regNo}</span>
                      )}
                    </div>
                  </div>

                  {/* 保健品配对 */}
                  {(p.supplementSpeed || p.supplementIsdg) && (
                    <div className="pt-3 border-t border-gray-50">
                      <span className="text-xs font-semibold text-[var(--brand-gold)]">配搭保健品</span>
                      <div className="mt-2 space-y-1.5">
                        {p.supplementSpeed && (
                          <p className="text-sm text-gray-700 flex items-start gap-2">
                            <span className="text-[var(--brand-gold)] mt-0.5">◆</span>
                            <span>{p.supplementSpeed}</span>
                          </p>
                        )}
                        {p.supplementIsdg && (
                          <p className="text-sm text-gray-700 flex items-start gap-2">
                            <span className="text-[var(--brand-gold)] mt-0.5">◆</span>
                            <span>{p.supplementIsdg}</span>
                          </p>
                        )}
                      </div>
                    </div>
                  )}

                  {/* 风险提示 */}
                  {p.risks && (
                    <div className="mt-3 pt-3 border-t border-gray-50">
                      <p className="text-xs text-amber-600 leading-relaxed">⚠️ {p.risks}</p>
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>
        </section>
      ))}

      {/* 合规脚注 */}
      <section className="py-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <p className="text-xs text-gray-400 leading-relaxed">
            * 本页面仅作产品信息整理，不构成医疗建议、诊断或疗效宣称。处方药须经香港注册医生评估后凭处方购买；
            保健品请按产品标签说明食用，如有疑问请咨询医生或药剂师。
          </p>
        </div>
      </section>
    </div>
  )
}
