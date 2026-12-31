import Link from 'next/link'

export const revalidate = 3600

const devices = [
  {
    icon: '🫀',
    name: '心口貼 · 動態心電 ER1',
    desc: '貼於胸口，單導聯 24 小時連續記錄，AI 自動分析心律，識別房顫、早搏等異常。',
    points: ['單導聯 24 小時連續記錄', 'AI 自動分析心律', '識別房顫、早搏等異常'],
  },
  {
    icon: '🩸',
    name: '糖尿計 · 藍牙血糖計',
    desc: '每次測量自動上傳，血糖曲線與用藥記錄同屏，復診時醫生直接看趨勢。',
    points: ['每次測量自動上傳', '血糖曲線與用藥記錄同屏', '復診時醫生直接看趨勢'],
  },
  {
    icon: '🔔',
    name: '預警 → 覆查',
    desc: '數據超出閾值即時提示；持續異常會通知用戶到就近診所或醫院做詳細檢查。',
    points: ['按個人情況設定預警閾值', '超出閾值即時提示', '持續異常通知就近覆查'],
  },
]

export default function SmartHealthPage() {
  return (
    <div>
      {/* Hero */}
      <section className="bg-gradient-to-br from-[var(--brand-navy)] via-brand-navy-soft to-[#123a6b] text-white py-20 relative overflow-hidden">
        <div className="absolute right-[-120px] top-[-120px] w-[420px] h-[420px] rounded-full bg-[radial-gradient(circle,rgba(201,168,76,.25),transparent_70%)]" />
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative">
          <p className="text-sm font-bold tracking-[2px] text-[var(--brand-gold)] uppercase mb-3">數智家醫 · SMART HOME CARE</p>
          <h1 className="text-4xl md:text-5xl font-extrabold leading-tight max-w-3xl">
            24 小時健康監測<br className="hidden md:block" />
            <span className="text-[var(--brand-gold)]">把治療前移到預防</span>
          </h1>
          <p className="text-lg text-[#cfe0f2] mt-6 max-w-2xl">
            心律、血糖等數據同步到系統，按個人情況設定預警閾值，不用天天跑醫院。由數據觸發覆查與復診，AI 只作監測與提示，診斷由醫生作出。
          </p>
          <div className="flex flex-wrap gap-3 mt-6">
            <span className="border border-white/25 px-4 py-1.5 rounded-full text-sm">24 小時連續記錄</span>
            <span className="border border-white/25 px-4 py-1.5 rounded-full text-sm">數據實時同步</span>
            <span className="border border-white/25 px-4 py-1.5 rounded-full text-sm">異常預警與通知</span>
          </div>
        </div>
      </section>

      {/* 三大能力 */}
      <section className="py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <p className="text-sm font-bold tracking-[2px] text-[var(--brand-gold)] uppercase">MONITORING</p>
            <h2 className="text-3xl font-bold text-[var(--brand-navy)] mt-2">監測 · 預警 · 覆查</h2>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {devices.map((d) => (
              <div key={d.name} className="bg-white border border-gray-100 rounded-2xl p-8 transition-all hover:shadow-lg hover:-translate-y-1">
                <div className="text-4xl mb-4">{d.icon}</div>
                <h3 className="text-lg font-bold text-[var(--brand-navy)]">{d.name}</h3>
                <p className="text-sm text-gray-600 mt-3 leading-relaxed">{d.desc}</p>
                <ul className="mt-4 space-y-1.5">
                  {d.points.map((pt, i) => (
                    <li key={i} className="text-sm text-gray-700 flex gap-2">
                      <span className="text-[#1a7f5c] font-bold">✓</span>{pt}
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 价值主张：预防胜于治疗 */}
      <section className="py-20 bg-[#f7f9fb]">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="bg-white rounded-2xl border border-gray-100 p-8 md:p-12 text-center">
            <p className="text-sm font-bold tracking-[2px] text-[var(--brand-gold)] uppercase">预防胜于治疗</p>
            <h2 className="text-2xl md:text-3xl font-bold text-[var(--brand-navy)] mt-3">監測是日常的「線」，檢查是關鍵的「點」</h2>
            <p className="text-gray-600 mt-5 leading-relaxed max-w-2xl mx-auto">
              由數據觸發覆查與復診，把治療前移到預防——監測數據持續記錄日常狀態，關鍵指標異常時觸發檢查與復診，而非等到症狀出現才就醫。
            </p>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-8">
              {[
                ['🫀', '心律監測', '識別房顫早搏'],
                ['🩸', '血糖監測', '曲線同屏解讀'],
                ['🔔', '預警通知', '超閾值即時提示'],
                ['🏥', '覆查銜接', '就近診所覆查'],
              ].map(([ic, t, d]) => (
                <div key={t} className="text-center">
                  <div className="text-3xl">{ic}</div>
                  <p className="text-sm font-bold text-[var(--brand-navy)] mt-2">{t}</p>
                  <p className="text-xs text-gray-500 mt-1">{d}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* 合规边界 */}
      <section className="py-16 bg-white">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="bg-[#E8D9A8]/30 border border-[var(--brand-gold)]/30 rounded-2xl p-8">
            <h3 className="text-lg font-bold text-[var(--brand-navy)] mb-3">合規邊界</h3>
            <ul className="text-sm text-gray-600 space-y-2">
              <li>· AI 只作監測與提示，診斷由醫生作出。</li>
              <li>· 監測數據與系統提示不構成診斷，急危重症請立即就醫。</li>
              <li>· 數據實時同步到系統，按個人情況設定預警閾值，不用天天跑醫院。</li>
            </ul>
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-16 bg-gradient-to-br from-[var(--brand-navy)] to-brand-navy-soft text-white">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h2 className="text-2xl font-bold">數智家醫 · 讓健康監測成為日常</h2>
          <p className="text-[#cfe0f2] mt-3">作為權益包以外的增值服務，按次或按年另行報價。</p>
          <div className="mt-8">
            <Link href="/contact" className="inline-block px-8 py-3 bg-[var(--brand-gold)] text-[var(--brand-navy)] font-bold rounded-xl hover:bg-[#dbb55f] transition-colors">
              諮詢開通
            </Link>
          </div>
        </div>
      </section>
    </div>
  )
}
