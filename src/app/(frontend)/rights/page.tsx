import Link from 'next/link'
import prisma from '@/lib/prisma'
import RightPackageInquiryForm from '@/components/frontend/RightPackageInquiryForm'

export const revalidate = 60

export default async function RightsPage() {
  const packages = await prisma.rightPackage.findMany({
    where: { isActive: true },
    orderBy: { sortOrder: 'asc' },
  })
  const diseasePacks = packages.filter((p) => p.type === 'disease')
  const peoplePacks = packages.filter((p) => p.type === 'people')

  return (
    <div>
      {/* Hero */}
      <section className="bg-gradient-to-br from-[#0A2647] via-[#0d3060] to-[#123a6b] text-white py-20 relative overflow-hidden">
        <div className="absolute right-[-120px] top-[-120px] w-[420px] h-[420px] rounded-full bg-[radial-gradient(circle,rgba(201,168,76,.25),transparent_70%)]" />
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative">
          <p className="text-sm font-bold tracking-[2px] text-[#C9A84C] uppercase mb-3">慢病共治权益包</p>
          <h1 className="text-4xl md:text-5xl font-extrabold leading-tight max-w-3xl">
            把「復診、開方、購藥、<br className="hidden md:block" />
            跟蹤、諮詢」一次打包
          </h1>
          <p className="text-lg text-[#cfe0f2] mt-6 max-w-2xl">
            為內地長期病患者設計：持有內地執業證的香港註冊醫生視頻復診開方，由持牌香港藥房原包裝直郵到家，按周期付費。
          </p>
          <div className="flex flex-wrap gap-3 mt-6">
            <span className="border border-white/25 px-4 py-1.5 rounded-full text-sm">兩地行醫權港醫遠程問診</span>
            <span className="border border-white/25 px-4 py-1.5 rounded-full text-sm">原產地藥品直送</span>
            <span className="border border-white/25 px-4 py-1.5 rounded-full text-sm">5-7 天直郵到家</span>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6 mt-12">
            <div className="text-center"><div className="text-4xl font-extrabold text-[#C9A84C]">3</div><div className="text-sm text-[#a9c0d8] mt-1">慢病專治包</div></div>
            <div className="text-center"><div className="text-4xl font-extrabold text-[#C9A84C]">4</div><div className="text-sm text-[#a9c0d8] mt-1">人群關愛包</div></div>
            <div className="text-center"><div className="text-4xl font-extrabold text-[#C9A84C]">3/6/12</div><div className="text-sm text-[#a9c0d8] mt-1">個月檔位可選</div></div>
            <div className="text-center"><div className="text-4xl font-extrabold text-[#C9A84C]">5-7</div><div className="text-sm text-[#a9c0d8] mt-1">天跨境直郵</div></div>
          </div>
        </div>
      </section>

      {/* 三大专治包 */}
      <section className="py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <p className="text-sm font-bold tracking-[2px] text-[#C9A84C] uppercase">CHRONIC CARE PACKS</p>
            <h2 className="text-3xl font-bold text-[#0A2647] mt-2">慢病專治包</h2>
            <p className="text-gray-500 mt-3">按病種配對處方藥與營養補充，各專治包均可按 3／6／12 個月檔位選購。</p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {diseasePacks.map((p) => {
              const services = (p.services || '').split('\n').filter(Boolean)
              const accent = p.key === 'diabetes' ? 'from-[#1a7f5c] to-[#2ea87f]' : p.key === 'cardio' ? 'from-[#b5483a] to-[#d96b5c]' : 'from-[#b58a2a] to-[#dbb55f]'
              return (
                <div key={p.id} className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden flex flex-col transition-all hover:shadow-lg hover:-translate-y-1">
                  <div className={`h-2 bg-gradient-to-r ${accent}`} />
                  <div className="p-7 flex-1 flex flex-col">
                    <span className="inline-block text-xs font-bold tracking-widest text-[#0A2647] bg-[#E8D9A8] px-3 py-1 rounded-md mb-4 w-fit">
                      {String(p.sortOrder).padStart(2, '0')} · {p.titleEn}
                    </span>
                    <h3 className="text-2xl font-extrabold text-[#0A2647]">{p.title}</h3>
                    <p className="text-sm text-gray-600 mt-3">{p.fit}</p>
                    <ul className="mt-5 space-y-2 flex-1">
                      {services.map((s, i) => (
                        <li key={i} className="text-sm text-gray-700 flex gap-2">
                          <span className="text-[#1a7f5c] font-bold">✓</span>{s}
                        </li>
                      ))}
                    </ul>
                    {p.drugRx && (
                      <div className="mt-5 bg-gray-50 rounded-xl p-4">
                        <p className="text-xs font-bold text-[#0A2647] mb-1.5">處方藥 · 配對</p>
                        <p className="text-sm text-gray-600">{p.drugRx}</p>
                        {p.supplement && <p className="text-sm text-gray-600 mt-1.5">{p.supplement}</p>}
                      </div>
                    )}
                    {p.device && (
                      <div className="mt-4 bg-blue-50 rounded-xl p-4">
                        <p className="text-xs font-bold text-[#0A2647] mb-1.5">器械與監測</p>
                        <p className="text-sm text-gray-600">{p.device}</p>
                      </div>
                    )}
                    {p.notes && (
                      <div className="mt-4">
                        <p className="text-xs font-bold text-[#0A2647] mb-1.5">用藥提示</p>
                        <ul className="space-y-1">
                          {p.notes.split('\n').filter(Boolean).map((n, i) => (
                            <li key={i} className="text-xs text-gray-500 flex gap-1.5">
                              <span className="text-[#C9A84C]">·</span>{n}
                            </li>
                          ))}
                        </ul>
                      </div>
                    )}
                    {p.price && (
                      <div className="mt-5 pt-5 border-t border-gray-100 flex items-baseline gap-3 flex-wrap">
                        <span className="text-3xl font-extrabold text-[#0A2647]">RMB {p.price}</span>
                        {p.totalValue && <span className="text-sm text-gray-400 line-through">{p.totalValue}</span>}
                        {p.discount && <span className="text-xs font-bold text-[#0A2647] bg-[#E8D9A8] px-2 py-0.5 rounded">{p.discount}</span>}
                      </div>
                    )}
                    <Link href={`/rights/${p.key}`} className="mt-6 text-sm font-semibold text-[#C9A84C] hover:text-[#0A2647] transition-colors">
                      了解詳情 →
                    </Link>
                  </div>
                </div>
              )
            })}
          </div>
        </div>
      </section>

      {/* 人群关爱包 */}
      <section className="py-20 bg-[#f7f9fb]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <p className="text-sm font-bold tracking-[2px] text-[#C9A84C] uppercase">一人一包</p>
            <h2 className="text-3xl font-bold text-[#0A2647] mt-2">人群關愛包</h2>
            <p className="text-gray-500 mt-3">按年齡與性別設計：長者控風險、男士調代謝、女士護內分泌、青少年顧成長。</p>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {peoplePacks.map((p) => (
              <Link key={p.id} href={`/rights/${p.key}`} className="bg-white border border-gray-100 rounded-2xl p-6 transition-all hover:border-[#C9A84C] hover:shadow-md">
                <div className="text-3xl mb-3">{p.icon || '💊'}</div>
                <h3 className="text-lg font-bold text-[#0A2647]">{p.title}</h3>
                {p.ageRange && <p className="text-sm text-[#C9A84C] font-semibold mt-1">{p.ageRange}</p>}
                <p className="text-sm text-gray-500 mt-3 leading-relaxed">{p.fit}</p>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* 档位 */}
      <section className="py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <p className="text-sm font-bold tracking-[2px] text-[#C9A84C] uppercase">檔位選擇</p>
            <h2 className="text-3xl font-bold text-[#0A2647] mt-2">按周期選購</h2>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="bg-white border-2 border-gray-100 rounded-2xl p-8 text-center">
              <h3 className="text-xl font-extrabold text-[#0A2647]">3 個月</h3>
              <p className="text-sm text-gray-500 mt-2">體驗檔</p>
              <ul className="text-sm text-gray-600 mt-4 space-y-1.5 text-left">
                <li>1 次首診 + 2 次復診</li><li>原包裝直郵</li><li>指標趨勢記錄</li>
              </ul>
            </div>
            <div className="bg-white border-2 border-gray-100 rounded-2xl p-8 text-center">
              <h3 className="text-xl font-extrabold text-[#0A2647]">6 個月</h3>
              <p className="text-sm text-gray-500 mt-2">單價更優</p>
              <ul className="text-sm text-gray-600 mt-4 space-y-1.5 text-left">
                <li>建檔 + 4 次復診</li><li>原包裝直郵</li><li>藥師諮詢 + 提醒</li>
              </ul>
            </div>
            <div className="relative bg-white border-2 border-[#C9A84C] rounded-2xl p-8 text-center shadow-md">
              <span className="absolute -top-3 left-1/2 -translate-x-1/2 bg-[#C9A84C] text-[#0A2647] text-xs font-bold px-4 py-1 rounded-full">· 最省</span>
              <h3 className="text-xl font-extrabold text-[#0A2647]">12 個月</h3>
              <p className="text-sm text-gray-500 mt-2">單價最低 · 一年方案</p>
              <ul className="text-sm text-gray-600 mt-4 space-y-1.5 text-left">
                <li>建檔 + 年度 4 季節奏</li><li>原包裝直郵</li><li>年度評估 + 續包銜接</li>
              </ul>
            </div>
          </div>
        </div>
      </section>

      {/* 六步流程 */}
      <section className="py-20 bg-[#f7f9fb]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <p className="text-sm font-bold tracking-[2px] text-[#C9A84C] uppercase">HOW IT WORKS</p>
            <h2 className="text-3xl font-bold text-[#0A2647] mt-2">六步開通 · 全程留痕</h2>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-6 gap-4">
            {[
              ['1', '掃碼註冊', '微信掃碼進入小程序，實名認證'],
              ['2', '上傳病歷', '上傳病歷與檢查報告，完成資格預審'],
              ['3', '選包與檔位', '選定權益包與 3/6/12 個月檔位'],
              ['4', '視頻復診', '香港註冊醫生視頻問診，開具電子處方'],
              ['5', '憑方配藥', '持牌藥房憑方配藥，藥劑師逐單審方'],
              ['6', '申報清關', '按個人自用申報，直郵到家'],
            ].map(([n, t, d]) => (
              <div key={n} className="bg-white rounded-xl p-5 text-center border border-gray-100">
                <div className="w-8 h-8 rounded-full bg-[#0A2647] text-white font-bold flex items-center justify-center mx-auto mb-3 text-sm">{n}</div>
                <h3 className="text-sm font-bold text-[#0A2647]">{t}</h3>
                <p className="text-xs text-gray-500 mt-1.5">{d}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 增值服务 */}
      <section className="py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <p className="text-sm font-bold tracking-[2px] text-[#C9A84C] uppercase">增值服務</p>
            <h2 className="text-3xl font-bold text-[#0A2647] mt-2">權益包之外 · 按需加購</h2>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {[
              ['跨境醫療專車', 'SHUTTLE · 出行', ['家門口到香港醫院點對點接送', '口岸車上辦理過關，全程不用下車', '醫生／護士／救護員隨行陪護可選', '車載心電監護、AED 等設備']],
              ['尚醫通 · 到港就醫', 'GREEN CHANNEL · 就醫', ['香港八大私家醫院門診預約', '檢查、日間程序、住院檔期協調', '專人非臨床陪同、出院銜接', '費用由院方直接向客戶收取']],
              ['數智家醫 · 24h 監測', 'SMART HOME CARE · 監測', ['心口貼 ER1 動態心電 24h 記錄', '藍牙血糖計自動上傳', '異常預警 → 覆查 → 復診', 'AI 只作監測，診斷由醫生作出']],
            ].map(([t, s, items]) => (
              <div key={t as string} className="bg-white border border-gray-100 rounded-2xl p-7">
                <h3 className="text-lg font-bold text-[#0A2647]">{t}</h3>
                <p className="text-xs text-[#C9A84C] font-semibold tracking-widest mt-1.5 mb-4">{s}</p>
                <ul className="text-sm text-gray-600 space-y-1.5">
                  {(items as string[]).map((it, i) => <li key={i} className="flex gap-2"><span className="text-[#C9A84C] font-bold">·</span>{it}</li>)}
                </ul>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 意向登記 */}
      <section className="py-20 bg-[#f7f9fb]">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-10">
            <p className="text-sm font-bold tracking-[2px] text-[#C9A84C] uppercase">登記體驗意向</p>
            <h2 className="text-3xl font-bold text-[#0A2647] mt-2">權益包服務意向登記</h2>
            <p className="text-gray-500 mt-3">本頁為服務介紹與信息登記，不提供診療、開方、售藥及支付功能；留下意向，服務專員將在 1 個工作日內與您聯繫。</p>
          </div>
          <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-8">
            <RightPackageInquiryForm />
          </div>
        </div>
      </section>

      {/* 合规披露 */}
      <div className="bg-[#f7f9fb] border-t border-gray-100 py-8">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-xs text-gray-500 space-y-1.5">
          <p>© 2026 大灣區生命科技有限公司（GBA Life Science）。處方藥須經醫生復診評估後憑處方、實名購買，僅限患者本人自用，不得轉售、不得代購。</p>
          <p>包內「營養補充組合」為保健食品，不是藥物，不能代替藥物治療疾病；請按標籤說明食用。本頁為權益包內容說明，不構成診療建議或療效承諾；具體價格、權益與期限以正式服務協議為準。</p>
          <p>本服務僅承接常見病、慢性病復診與隨訪，不適用於首診及急危重症；如有急性不適，請立即線下就醫。</p>
        </div>
      </div>
    </div>
  )
}
