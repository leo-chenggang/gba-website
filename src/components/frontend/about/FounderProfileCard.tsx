const DEFAULT_BADGES = [
  '大湾区香港医生协会创办人',
  '中国国家行政学院创会副主席',
  '伦敦大学医学院毕业 · 香港医学专科院士',
  '香港医委会及中国执业医师双重资格认证',
  '香港特区政府医学荣誉勋章（M.H）',
  '广州南沙信兴互联网医院有限公司创始人',
]

const DEFAULT_INTRO = '医者仁心：倡导「医疗无界限」理念，率先打通跨境远程医疗通路，带领香港名医融入国家医疗大健康体系。'

export default function FounderProfileCard({
  name,
  badges,
  intro,
}: {
  name?: string | null
  badges?: string[] | null
  intro?: string | null
}) {
  const b = badges && badges.length > 0 ? badges : DEFAULT_BADGES
  return (
    <section id="founder" className="py-20 bg-[#F4F9F8] scroll-mt-20">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
          <div className="grid md:grid-cols-5">
            {/* 左：人物 */}
            <div className="md:col-span-2 bg-gradient-to-br from-brand-navy-deep to-[#144d7c] text-white p-8 flex flex-col justify-center">
              <p className="text-xs font-bold tracking-[2px] text-[var(--brand-gold)] uppercase">创办人 · 医务总监</p>
              <h2 className="text-2xl font-extrabold mt-3">{name || '刘信通医生'}</h2>
              <p className="text-sm text-[#cfe0f2] mt-2">港壹医平台 · 广州南沙信兴互联网医院</p>
              <div className="mt-6 flex items-center gap-3">
                <div className="w-12 h-12 rounded-full bg-clinical-teal-bright/20 border border-clinical-teal-bright/40 flex items-center justify-center text-clinical-teal-bright font-bold text-lg">
                  刘
                </div>
                <p className="text-xs text-[#cfe0f2] leading-relaxed">双牌照医生<br />香港 + 内地执业</p>
              </div>
            </div>

            {/* 右：认证徽章网格 + 理念 */}
            <div className="md:col-span-3 p-8">
              <p className="text-xs font-bold tracking-[2px] text-gray-500 uppercase mb-4">认证资质徽章</p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {b.map((badge, i) => (
                  <div key={i} className="flex items-start gap-2 bg-[#F4F9F8] rounded-lg px-3 py-2.5">
                    <span className="w-5 h-5 rounded-full bg-clinical-teal-bright text-white text-[10px] font-bold flex items-center justify-center shrink-0 mt-0.5">
                      {String(i + 1)}
                    </span>
                    <span className="text-sm text-brand-navy-deep leading-snug">{badge}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
          {/* 理念引用块 */}
          <div className="border-t border-gray-100 px-8 py-6 bg-[#F4F9F8]/50">
            <p className="text-brand-navy-deep leading-relaxed italic">
              <span className="text-clinical-teal-bright font-bold not-italic">「</span>
              {intro || DEFAULT_INTRO}
              <span className="text-clinical-teal-bright font-bold not-italic">」</span>
            </p>
          </div>
        </div>
      </div>
    </section>
  )
}
