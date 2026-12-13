import Link from 'next/link'
import { notFound } from 'next/navigation'
import prisma from '@/lib/prisma'

export const revalidate = 60

// 一年服务节奏（四季度）
const annualRhythm = [
  ['第 1 季', '建檔首診', '實名建檔、上傳病歷，首次視頻復診，確定用藥方案與檔位。'],
  ['第 2 季', '首次復診', '評估用藥反應、調整劑量，按新處方重新配藥直郵。'],
  ['第 3 季', '指標覆盤', '回顧血糖／血壓／尿酸等趨勢，檢視用藥依從性。'],
  ['第 4 季', '年度評估', '總結全年指標，續包或升級檔位，銜接下一年方案。'],
]

// 通用 FAQ
const faqs = [
  ['需要本人復診嗎？', '需要。每次續方均須本人視頻復診，由醫生評估後開具，不接受代診代開。'],
  ['藥品怎麼送到？', '香港註冊藥房配藥後，按個人自用、合理數量申報，由京東物流派送至指定地址。'],
  ['中途可以換藥嗎？', '可以。復診時醫生按指標調整方案，按新處方重新配藥。'],
  ['在家量血壓、測血糖，數據帶回復診。', ''],
]

export default async function RightPackageDetailPage({ params }: { params: Promise<{ key: string }> }) {
  const { key } = await params
  const pkg = await prisma.rightPackage.findUnique({ where: { key } })
  if (!pkg || !pkg.isActive) notFound()

  const services = (pkg.services || '').split('\n').filter(Boolean)

  return (
    <div>
      {/* Hero */}
      <section className="bg-gradient-to-br from-[#0A2647] via-[#0d3060] to-[#123a6b] text-white py-16">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <Link href="/rights" className="text-sm text-[#a9c0d8] hover:text-white transition-colors">← 返回權益包</Link>
          <p className="text-sm font-bold tracking-[2px] text-[#C9A84C] uppercase mt-6">{pkg.type === 'disease' ? '慢病專治包' : '人群關愛包'}</p>
          <h1 className="text-4xl font-extrabold mt-2">{pkg.title}</h1>
          {pkg.titleEn && <p className="text-lg text-[#cfe0f2] mt-2 tracking-wider">{pkg.titleEn}</p>}
          {pkg.fit && <p className="text-base text-[#cfe0f2] mt-4 max-w-2xl">{pkg.fit}</p>}
          {pkg.price && (
            <div className="mt-6 flex items-baseline gap-3 flex-wrap">
              <span className="text-3xl font-extrabold text-[#C9A84C]">RMB {pkg.price}</span>
              {pkg.totalValue && <span className="text-lg text-[#a9c0d8] line-through">{pkg.totalValue}</span>}
              {pkg.discount && <span className="text-sm font-bold text-[#0A2647] bg-[#C9A84C] px-3 py-1 rounded-full">{pkg.discount}</span>}
            </div>
          )}
        </div>
      </section>

      <section className="py-14 bg-white">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 grid md:grid-cols-2 gap-8">
          {/* 服务清单 */}
          <div>
            <h2 className="text-xl font-bold text-[#0A2647] mb-4">服務內容</h2>
            <ul className="space-y-3">
              {services.map((s, i) => (
                <li key={i} className="flex gap-3 text-gray-700">
                  <span className="w-6 h-6 rounded-full bg-[#E8D9A8] text-[#0A2647] text-xs font-bold flex items-center justify-center shrink-0 mt-0.5">{i + 1}</span>
                  <span className="text-sm leading-relaxed">{s}</span>
                </li>
              ))}
            </ul>
          </div>
          {/* 处方药/保健品配对 */}
          <div className="space-y-5">
            {pkg.drugRx && (
              <div className="bg-[#f7f9fb] rounded-2xl p-6 border border-gray-100">
                <h3 className="text-sm font-bold text-[#0A2647] mb-2">處方藥 · 配對</h3>
                <p className="text-sm text-gray-600 leading-relaxed">{pkg.drugRx}</p>
              </div>
            )}
            {pkg.supplement && (
              <div className="bg-[#f7f9fb] rounded-2xl p-6 border border-gray-100">
                <h3 className="text-sm font-bold text-[#0A2647] mb-2">營養補充 · 配對</h3>
                <p className="text-sm text-gray-600 leading-relaxed">{pkg.supplement}</p>
              </div>
            )}
            {pkg.tagline && (
              <div className="bg-[#E8D9A8]/40 rounded-2xl p-6 border border-[#C9A84C]/30">
                <h3 className="text-sm font-bold text-[#0A2647] mb-2">配搭要點</h3>
                <p className="text-sm text-gray-700 font-medium">{pkg.tagline}</p>
              </div>
            )}
            {pkg.device && (
              <div className="bg-blue-50 rounded-2xl p-6 border border-blue-100">
                <h3 className="text-sm font-bold text-[#0A2647] mb-2">器械與監測</h3>
                <p className="text-sm text-gray-600 leading-relaxed">{pkg.device}</p>
              </div>
            )}
            {pkg.notes && (
              <div className="bg-white rounded-2xl p-6 border border-gray-100">
                <h3 className="text-sm font-bold text-[#0A2647] mb-2">用藥提示</h3>
                <ul className="space-y-1.5">
                  {pkg.notes.split('\n').filter(Boolean).map((n, i) => (
                    <li key={i} className="text-xs text-gray-500 flex gap-1.5">
                      <span className="text-[#C9A84C]">·</span>{n}
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* 一年服务节奏（专治包展示） */}
      {pkg.type === 'disease' && (
        <section className="py-14 bg-[#f7f9fb]">
          <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
            <h2 className="text-xl font-bold text-[#0A2647] mb-6 text-center">一年服務節奏</h2>
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
              {annualRhythm.map(([q, t, d]) => (
                <div key={q} className="bg-white rounded-xl p-5 border border-gray-100">
                  <p className="text-sm font-bold text-[#C9A84C]">{q}</p>
                  <p className="text-base font-bold text-[#0A2647] mt-1">{t}</p>
                  <p className="text-xs text-gray-500 mt-2 leading-relaxed">{d}</p>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* FAQ */}
      <section className="py-14 bg-white">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <h2 className="text-xl font-bold text-[#0A2647] mb-6 text-center">常見問題</h2>
          <div className="space-y-3">
            {faqs.filter((f) => f[1]).map(([q, a], i) => (
              <div key={i} className="border border-gray-100 rounded-xl p-5">
                <p className="text-sm font-semibold text-[#0A2647]">Q：{q}</p>
                <p className="text-sm text-gray-600 mt-2 leading-relaxed">{a}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-14 bg-gradient-to-br from-[#0A2647] to-[#0d3060] text-white">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h2 className="text-2xl font-bold">選包與檔位 · 3／6／12 個月</h2>
          <p className="text-[#cfe0f2] mt-3">檔位越長單價越低，12 個月檔最省。</p>
          <div className="mt-8">
            <Link href="/contact" className="inline-block px-8 py-3 bg-[#C9A84C] text-[#0A2647] font-bold rounded-xl hover:bg-[#dbb55f] transition-colors">
              立即開通
            </Link>
          </div>
        </div>
      </section>
    </div>
  )
}
