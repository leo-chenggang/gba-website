'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'

interface DocItem {
  id: number
  title: string
  category: string
  fileUrl: string | null
  isPlaceholder: boolean
}

// ── 章节元数据（默认值，后续后台编辑可覆盖）──
const SECTIONS = [
  { key: 'ch1',  num: '一', title: '摘要与五方责任架构', risk: 'ok', concl: '五项职能分属五个有资质主体，平台运营方不从事诊疗、不销售药品、不接触药品货款，实现责任隔离。' },
  { key: 'ch2',  num: '二', title: '合规总论：五方主体与六层防线', risk: 'ok', concl: '五项职能交由五个持牌主体，六层防线逐层对应法定要求，与无资质代购、个人中介有本质区别。' },
  { key: 'ch3',  num: '三', title: '《药品管理法实施条例》第四十八条', risk: 'ok', concl: '个人自用跨境药品通道具备「法律＋行政法规」双层依据，以「自用」与「合理数量」两项原则为边界。' },
  { key: 'ch4',  num: '四', title: '清关实操：五步执行与材料流转', risk: 'ok', concl: '将「人、病、药、审、运」五个环节串联，每一份申报均有对应材料支撑，实现各环节留痕。' },
  { key: 'ch5',  num: '五', title: '信兴互联网医院资质与诊疗边界', risk: 'ok', concl: '信兴是香港医生接入内地合规体系的关键节点，使香港医生能在内地法律框架内合法接诊、开方。' },
  { key: 'ch6',  num: '六', title: '独立体系：与「港澳药械通」的区分', risk: 'red', concl: '港壹医走「个人自用药品跨境申报」独立通道，与「港澳药械通」是两套不同体系，不得混同表述。' },
  { key: 'ch7',  num: '七', title: '医生内地行医权：法律论证', risk: 'ok', concl: '接诊医生经短期执业备案在内地合法接诊开方，非「无资格行医」，是两条执业路径的依法衔接。' },
  { key: 'ch8',  num: '八', title: '内地执业权形成：备案流程与条件', risk: 'ok', concl: '内地行医权由四项法定条件叠加形成，四者齐备处方方具内地合规效力。' },
  { key: 'ch9',  num: '九', title: '双轨处方：两地处方的法律定位', risk: 'ok', concl: '同一医生依同一病历开具双轨处方，避免药品与剂量错配，是整条服务链成立的前提。' },
  { key: 'ch10', num: '十', title: '服务范围：面向全国患者的依据', risk: 'ok', concl: '服务面向全国符合复诊条件的患者，不以户籍或常住地为准入条件，不提供首诊。' },
  { key: 'ch11', num: '十一', title: '物流商：合规承运的法规依据', risk: 'warn', concl: '物流商须具报关资质、如实申报、全程留痕；平台不承诺清关必然通过。' },
  { key: 'ch12', num: '十二', title: '资质文件清单与合作对接', risk: 'ok', concl: '六类资质文件可提供脱敏版本供核验，如需原件可预约线下尽调。' },
  { key: 'ch13', num: '十三', title: '免责声明与版本说明', risk: 'warn', concl: '本文件不构成医疗建议、诊疗邀约或药品疗效保证；具体条款以双方签署的正式协议为准。' },
  { key: 'app1', num: '附一', title: '跨境支付：不占个人外汇额度', risk: 'ok', concl: '蚂蚁国际（持牌）凭真实订单电子信息办理结售汇，不占用个人年度5万美元便利化额度。' },
  { key: 'app2', num: '附二', title: '数据合规与个人信息处理依据', risk: 'ok', concl: '逐项落实「最小必要、知情同意、单独同意、限定留存」四项要求。' },
  { key: 'app3', num: '附三', title: '处方流转与授权依据', risk: 'ok', concl: '患者须事先签署《处方流转授权书》，未经授权不得用于约定目的之外。' },
  { key: 'app4', num: '附四', title: '法规索引（按层级）', risk: 'ok', concl: '全文引用的法规依据按法律层级汇总，便于尽调查阅。' },
  { key: 'app5', num: '附五', title: '合作模式与对接方式', risk: 'ok', concl: '三种合作模式＋六步标准流程，责任边界清晰。' },
]

const RISK_STYLE: Record<string, { tag: string; tagCls: string; boxCls: string }> = {
  ok:   { tag: '✅ 合规',     tagCls: 'bg-green-700',   boxCls: 'bg-green-50 border-green-200' },
  warn: { tag: '⚠️ 边界',     tagCls: 'bg-amber-600',   boxCls: 'bg-amber-50 border-amber-200' },
  red:  { tag: '🚫 红线',     tagCls: 'bg-red-700',     boxCls: 'bg-red-50 border-red-200' },
}

function ConclusionBar({ risk, concl }: { risk: string; concl: string }) {
  const s = RISK_STYLE[risk] ?? RISK_STYLE.ok
  return (
    <div className={`flex items-start gap-3 rounded-xl px-4 py-3 mb-4 border ${s.boxCls}`}>
      <span className={`shrink-0 text-[11px] font-bold px-2.5 py-1 rounded-full text-white mt-0.5 ${s.tagCls}`}>{s.tag}</span>
      <p className="text-[14px] leading-relaxed text-gray-800"><b className="text-brand-navy">本章结论：</b>{concl}</p>
    </div>
  )
}

function LawBlock({ name, meta, children }: { name: string; meta?: string; children: React.ReactNode }) {
  return (
    <div className="border border-amber-200 border-l-4 border-l-brand-gold bg-amber-50/60 rounded-xl px-5 py-4 my-4">
      <p className="font-bold text-brand-navy text-[14.5px]">{name}</p>
      {meta && <p className="text-[12px] text-amber-700/80 mt-0.5 mb-2">{meta}</p>}
      <div className="text-[13.5px] text-gray-800">{children}</div>
    </div>
  )
}

function Table({ head, rows, card }: { head: string[]; rows: React.ReactNode[][]; card?: boolean }) {
  return (
    <div className="overflow-x-auto my-4 rounded-xl border border-gray-200">
      <table className={`w-full text-[13.5px] ${card ? 'card-table' : ''}`}>
        <thead>
          <tr>{head.map((h, i) => <th key={i} className="bg-brand-navy text-white text-left px-4 py-2.5 font-semibold text-[13px] whitespace-nowrap">{h}</th>)}</tr>
        </thead>
        <tbody>
          {rows.map((r, ri) => (
            <tr key={ri} className={ri % 2 === 0 ? 'bg-white' : 'bg-gray-50'}>
              {r.map((c, ci) => <td key={ci} data-label={head[ci]} className="px-4 py-2.5 align-top border-t border-gray-100">{c}</td>)}
            </tr>
          ))}
        </tbody>
      </table>
      <style jsx>{`
        @media (max-width: 768px) {
          .card-table thead { display: none; }
          .card-table tr { display: block; margin-bottom: 12px; border: 1px solid #e5e7eb; border-radius: 10px; }
          .card-table td { display: flex; gap: 12px; padding: 9px 14px; border: none !important; }
          .card-table td::before { content: attr(data-label); flex-shrink: 0; width: 84px; font-weight: 700; color: var(--brand-navy); }
        }
      `}</style>
    </div>
  )
}

function Note({ tone, children }: { tone: 'warn' | 'info' | 'gold'; children: React.ReactNode }) {
  const cls = tone === 'warn' ? 'bg-red-50 border-red-200 text-red-900'
    : tone === 'info' ? 'bg-blue-50 border-blue-200 text-blue-900'
    : 'bg-amber-50 border-amber-200 text-amber-900'
  return <div className={`rounded-xl px-4 py-3 my-4 text-[13.5px] border ${cls}`}>{children}</div>
}

export default function ComplianceDoc({ companyName }: { companyName: string }) {
  const router = useRouter()
  const [progress, setProgress] = useState(0)
  const [drawerOpen, setDrawerOpen] = useState(false)
  const [active, setActive] = useState('ch1')
  const [docs, setDocs] = useState<DocItem[]>([])
  const [showTop, setShowTop] = useState(false)

  useEffect(() => {
    const onScroll = () => {
      const h = document.documentElement
      setProgress((h.scrollTop / (h.scrollHeight - h.clientHeight)) * 100)
      setShowTop(h.scrollTop > 400)
    }
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => entries.forEach((e) => { if (e.isIntersecting) setActive(e.target.id) }),
      { rootMargin: '-20% 0px -70% 0px' }
    )
    document.querySelectorAll('section[data-ch]').forEach((s) => observer.observe(s))
    return () => observer.disconnect()
  }, [])

  useEffect(() => {
    fetch('/api/partner/documents').then((r) => r.json()).then(setDocs).catch(() => {})
  }, [])

  const logout = async () => {
    await fetch('/api/partner/auth', { method: 'DELETE' })
    router.push('/compliance/partner/login')
  }

  const goTop = () => window.scrollTo({ top: 0, behavior: 'smooth' })

  const toc = (
    <nav className="space-y-0.5">
      {SECTIONS.map((s) => (
        <a key={s.key} href={`#${s.key}`}
          onClick={() => setDrawerOpen(false)}
          className={`block px-3 py-2 rounded-lg text-[13px] transition-all ${
            active === s.key ? 'bg-amber-50 text-brand-navy font-semibold border-l-2 border-l-brand-gold' : 'text-gray-600 hover:bg-gray-50'
          }`}>
          <span className="text-[12px] text-brand-gold font-bold mr-1.5">{s.num}</span>{s.title}
        </a>
      ))}
    </nav>
  )

  return (
    <div className="min-h-screen bg-[#f5f6f8]">
      {/* 进度条 */}
      <div className="fixed top-0 left-0 h-[3px] bg-gradient-to-r from-brand-gold to-[#e6c664] z-[100]" style={{ width: `${progress}%` }} />

      {/* 顶栏 */}
      <header className="sticky top-0 z-50 bg-brand-navy text-white h-14 flex items-center justify-between px-4 shadow-md">
        <div className="flex items-center gap-3">
          <button onClick={() => setDrawerOpen(true)} className="md:hidden text-brand-gold text-xl leading-none">☰</button>
          <div className="w-8 h-8 rounded-lg bg-brand-gold text-brand-navy font-extrabold flex items-center justify-center text-sm">G</div>
          <div>
            <p className="font-semibold text-[14px] leading-tight">港壹医合作方合规说明</p>
            <p className="text-[11px] text-white/50">{companyName} · v5.1 · 机密</p>
          </div>
        </div>
        <button onClick={logout} className="text-[12px] text-white/70 hover:text-white px-3 py-1.5 rounded-lg hover:bg-white/10">退出</button>
      </header>

      <div className="max-w-[1400px] mx-auto flex">
        {/* 桌面目录 */}
        <aside className="hidden md:block w-[272px] shrink-0 sticky top-14 self-start h-[calc(100vh-56px)] overflow-y-auto bg-white border-r border-gray-200 p-4">
          <p className="text-[11px] font-bold text-gray-400 tracking-widest mb-3">目录 CONTENTS</p>
          {toc}
        </aside>

        {/* 移动端抽屉 */}
        {drawerOpen && (
          <div className="fixed inset-0 z-[90] md:hidden">
            <div className="absolute inset-0 bg-black/50" onClick={() => setDrawerOpen(false)} />
            <div className="absolute left-0 top-0 bottom-0 w-[78%] max-w-[300px] bg-white p-4 overflow-y-auto">
              <p className="text-[11px] font-bold text-gray-400 tracking-widest mb-3">目录 CONTENTS</p>
              {toc}
            </div>
          </div>
        )}

        {/* 正文 */}
        <main className="flex-1 min-w-0 px-4 md:px-8 py-6 md:py-8 max-w-[1080px] mx-auto">
          {/* 封面 */}
          <div className="relative overflow-hidden bg-gradient-to-br from-brand-navy via-brand-navy-soft to-[#123c6b] text-white rounded-2xl p-6 md:p-12 mb-6">
            <div className="text-[13px] text-white/60 tracking-wide mb-4">大湾区生命科技有限公司 · GBA LIFE TECHNOLOGY CO., LTD.</div>
            <h1 className="text-2xl md:text-4xl font-extrabold leading-tight">港壹医合作方<br />合规说明</h1>
            <p className="mt-3 text-[13px] md:text-[14px] text-white/70">香港注册医生远程复诊 · 香港注册药房合规配药 · 个人自用跨境药品申报通道</p>
            <div className="inline-flex items-center gap-1.5 mt-5 bg-red-700 text-white text-[12px] font-bold px-3.5 py-1.5 rounded-full">🔒 机密 · 仅供合作方内部参考</div>
            <div className="grid grid-cols-2 md:grid-cols-3 gap-3 mt-6">
              {[['文件编号','GBAL-COMP-2026-001'],['版本','v5.1 五方主体版'],['发布日期','2026年10月30日'],['适用对象','渠道·保险·康养·药房'],['文件属性','机密（CONFIDENTIAL）'],['资料用途','合作尽调·模式说明·法规备查']].map(([k,v]) => (
                <div key={k} className="bg-white/10 border border-white/10 rounded-lg px-3 py-2.5">
                  <p className="text-[11px] text-white/50">{k}</p><p className="text-[13px] font-semibold mt-0.5">{v}</p>
                </div>
              ))}
            </div>
          </div>

          {/* 四问导航 */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3 mb-6">
            {[['①','平台为何合规？','五方主体分立，六层防线逐层有据','ch1'],['②','信兴资质有何特殊性？','内地持牌医疗合规锚点','ch5'],['③','医生缘何可在内地行医？','短期执业备案，非无资格行医','ch7'],['④','服务范围为何及于全国？','面向全国复诊患者，不限户籍','ch10']].map(([q,t,d,id]) => (
              <a key={q} href={`#${id}`} onClick={() => setDrawerOpen(false)} className="flex gap-3 items-start bg-white border border-gray-200 rounded-xl p-4 hover:border-brand-gold hover:shadow-md transition-all">
                <span className="text-lg leading-none">{q}</span>
                <div><p className="font-bold text-brand-navy text-[14px]">{t}</p><p className="text-[12.5px] text-gray-500 mt-0.5">{d}</p></div>
                <span className="ml-auto text-brand-gold font-bold">→</span>
              </a>
            ))}
          </div>

          {/* 合规全景地图 */}
          <div className="bg-white border border-gray-200 rounded-2xl p-5 md:p-7 mb-6">
            <h2 className="text-[16px] md:text-[18px] font-bold text-brand-navy text-center">合规全景 · 五环节 · 五主体 · 四流合一</h2>
            <p className="text-center text-[12.5px] text-gray-500 mt-1 mb-5">港医港药闭环：每一环节由持牌主体承接、对应明确法规依据</p>
            <div className="flex flex-col md:flex-row md:items-stretch gap-2 overflow-x-auto">
              {[['1','复诊问诊','信兴互联网医院','持内地牌照·留病历'],['2','开具双处方','双执业医生','香港注册＋内地备案'],['3','审方配药','华兴药行','香港注册药房'],['4','跨境支付','蚂蚁国际','持牌·人民币→港币'],['5','报关清关','物流商','个人自用申报']].map(([n,t,b,s],i) => (
                <div key={n} className="flex md:flex-col items-center gap-2">
                  <div className="flex-1 w-full bg-gray-50 border border-gray-200 rounded-xl px-3 py-3">
                    <span className="inline-flex w-6 h-6 rounded-full bg-brand-navy text-brand-gold font-bold text-[12px] items-center justify-center mb-2">{n}</span>
                    <p className="font-bold text-brand-navy text-[14px]">{t}</p>
                    <p className="text-[11.5px] text-gray-600 mt-1"><b className="text-brand-navy">{b}</b><br />{s}</p>
                  </div>
                  {i < 4 && <span className="text-brand-gold font-bold md:rotate-0 rotate-90">›</span>}
                </div>
              ))}
            </div>
            <div className="flex flex-wrap gap-x-4 gap-y-1 justify-center mt-4 text-[12px] text-gray-500">
              <span>🩺 医疗流 · 📋 处方流 · 💊 货物流 · 💱 资金流</span>
            </div>
          </div>

          {/* ═══ 一 ═══ */}
          <SectionOne />
          <SectionTwo />
          <SectionThree />
          <SectionFour />
          <SectionFive />
          <SectionSix />
          <SectionSeven />
          <SectionEight />
          <SectionNine />
          <SectionTen />
          <SectionEleven />
          <SectionTwelve />
          <SectionThirteen />
          <SectionApp1 />
          <SectionApp2 />
          <SectionApp3 />
          <SectionApp4 />
          <SectionApp5 />

          {/* 证明文件区块 */}
          <section data-ch="docs" className="bg-white border border-gray-200 rounded-2xl p-5 md:p-8 mb-6">
            <div className="flex items-center gap-3 mb-4">
              <span className="w-10 h-10 rounded-xl bg-brand-navy text-brand-gold font-extrabold flex items-center justify-center">📎</span>
              <div><h2 className="text-[18px] font-bold text-brand-navy">资质证明文件</h2><p className="text-[12px] text-gray-400">Credential Documents</p></div>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {docs.map((d) => (
                <div key={d.id} className="border border-gray-200 rounded-xl p-4 flex items-start gap-3">
                  <span className="text-xl">📄</span>
                  <div className="flex-1 min-w-0">
                    <p className="font-semibold text-brand-navy text-[14px]">{d.title}</p>
                    {d.fileUrl && !d.isPlaceholder ? (
                      <a href={d.fileUrl} target="_blank" rel="noopener noreferrer" className="text-[12.5px] text-amber-700 hover:underline mt-1 inline-block">查看文件 →</a>
                    ) : (
                      <p className="text-[12px] text-gray-400 mt-1">待补充（文件到位后由管理员上传）</p>
                    )}
                  </div>
                  {d.isPlaceholder ? <span className="text-[11px] bg-gray-100 text-gray-500 px-2 py-0.5 rounded">占位</span> : <span className="text-[11px] bg-green-100 text-green-700 px-2 py-0.5 rounded">已上传</span>}
                </div>
              ))}
            </div>
          </section>

          <div className="text-center text-[12px] text-gray-400 py-8">
            <p className="text-[14px] text-gray-500">让香港的专业医疗资源，以合规的方式服务全国患者。</p>
            <p className="mt-2">大湾区生命科技有限公司 · GBAL-COMP-2026-001 · v5.1 · 机密</p>
          </div>
        </main>
      </div>

      {/* 回到顶部 */}
      {showTop && (
        <button onClick={goTop} className="fixed bottom-6 right-4 md:right-8 w-11 h-11 rounded-full bg-brand-navy text-brand-gold text-lg shadow-lg hover:bg-brand-navy-soft z-50 flex items-center justify-center">↑</button>
      )}
    </div>
  )
}

// ── 以下为各章节正文组件（结构 = HTML v2，内容忠实原文）──

function SectionOne() {
  return (
    <section data-ch="ch1" className="bg-white border border-gray-200 rounded-2xl p-5 md:p-8 mb-6">
      <ChapterHead num="一" title="摘要与五方责任架构" en="Summary & Five-Party Responsibility Structure" />
      <ConclusionBar risk="ok" concl="五项职能分属五个有资质主体，平台运营方不从事诊疗、不销售药品、不接触药品货款，实现责任隔离。" />
      <p className="text-[14px] text-gray-600 leading-relaxed">本文件面向拟与港壹医开展合作的机构，就合作方最关切的四项问题作出书面说明：<b className="text-brand-navy">平台为何合规、信兴互联网医院资质的特殊性、接诊医生缘何可在内地行医、服务范围为何及于全国</b>。全文以现行有效法律法规为依据，逐项标注法规全称与条款。</p>
      <h3 className="text-[15px] font-bold text-brand-navy mt-6 mb-3">核心结论</h3>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
        {[
          ['①','责任隔离','医疗、药品、处方、平台、物流五项职能分属五个有资质主体；平台运营方不从事诊疗、不销售药品、不接触药品货款。'],
          ['②','通道依据','个人自用、合理数量药品进境，以《药品管理法实施条例》第48条为依据，《药品管理法》第64条为法律层面配套。'],
          ['③','行医依据','香港注册医生经内地执业备案后，依《医师法》第14条、《医师执业注册管理办法》第7条及 CEPA 短期执业安排合法接诊开方，非「无资格行医」。'],
          ['④','服务范围','以广州南沙信兴互联网医院为载体，服务全国范围内符合复诊条件的患者，不限户籍与常住地。'],
        ].map(([i,t,d]) => (
          <div key={i} className="border border-gray-200 rounded-xl p-4">
            <span className="inline-flex w-5 h-5 rounded-full bg-brand-gold text-brand-navy font-bold text-[11px] items-center justify-center mb-2">{i}</span>
            <p className="font-bold text-brand-navy text-[13.5px] mb-1">{t}</p>
            <p className="text-[12.5px] text-gray-600">{d}</p>
          </div>
        ))}
      </div>
      <h3 className="text-[15px] font-bold text-brand-navy mt-6 mb-3">五方主体与责任隔离</h3>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
        {[
          ['大湾区生命科技有限公司','平台运营与技术服务方','信息技术支持、流程衔接、系统维护、合作对接','医疗、药品、物流责任'],
          ['广州南沙信兴互联网医院','持内地牌照的互联网医疗机构','在线复诊问诊、病历记录、医疗责任承接','不销售药品、不经营物流'],
          ['医生团体','持香港注册与内地执业备案的接诊医生','独立问诊、亲自开具合规的内地处方与香港处方','不碰货款、不持药房牌照'],
          ['大湾区香港华兴药行有限公司','香港注册药房','药品采购、质量把控、处方审核、配药与发药','线上诊疗与平台技术责任'],
          ['物流商','具备跨境承运与报关资质的承运方','合规承运、报关申报、完税、全程轨迹可查','不诊疗、不调配、不接触完整病历'],
        ].map(([n,r,do_,no]) => (
          <div key={n} className="border border-gray-200 rounded-xl p-4">
            <p className="font-bold text-brand-navy text-[14px]">{n}</p>
            <p className="text-[11px] text-gray-400 bg-gray-100 rounded px-2 py-0.5 inline-block mt-1 mb-2">{r}</p>
            <p className="text-[12.5px] text-gray-600 mt-1"><span className="font-bold text-green-700">✅ 承担：</span>{do_}</p>
            <p className="text-[12.5px] text-gray-600 mt-1"><span className="font-bold text-red-600">🚫 不承担：</span>{no}</p>
          </div>
        ))}
      </div>
      <Note tone="gold"><b>适用前提：</b>本文件所说明之合规机制，以患者本人使用、合理数量为边界；禁止清单药品（麻醉药品、精神药品、疫苗、血液制品等）不在服务范围内。</Note>
    </section>
  )
}

function SectionTwo() {
  const shields = [
    ['💊','药品防线','《药品管理法》第五章＋《实施条例》第48条','配药由香港注册药房执行，处方经药剂师审核'],
    ['🩺','医疗防线','《互联网诊疗管理办法》第3、5、14、16、17条','复诊为主，处方由接诊医师本人开具，病历留存'],
    ['🌐','跨境防线','《实施条例》第48条＋《海关法》第28条','以个人自用、合理数量为限，走个人物品申报通道'],
    ['🔐','数据防线','《个人信息保护法》＋《数据安全法》第27条','最小必要、单独同意、30天删除、加密存储'],
    ['📜','资质防线','《互联网信息服务管理办法》＋《互联网药品信息服务管理办法》','ICP 许可与互联网药品信息服务备案分别取得'],
    ['🚚','物流防线','《海关法》第10条＋个人邮递物品监管规定','承运方报关完税，全程轨迹可查'],
  ]
  return (
    <section data-ch="ch2" className="bg-white border border-gray-200 rounded-2xl p-5 md:p-8 mb-6">
      <ChapterHead num="二" title="合规总论：五方主体与六层防线" en="Compliance Overview & Six-Layer Defense" />
      <ConclusionBar risk="ok" concl="五项职能交由五个持牌主体，六层防线逐层对应法定要求，与无资质代购、个人中介有本质区别。" />
      <p className="text-[14px] text-gray-600 leading-relaxed">平台合规的核心机制，是将「医疗、药品、处方、平台、物流」五项职能交由五个分别具备资质的主体承担，各主体在法定权限内运行，资金、药品、病历数据分别归位、互不交叉。平台运营方仅提供信息技术与流程衔接服务。</p>
      <h3 className="text-[15px] font-bold text-brand-navy mt-6 mb-3">六层合规防线</h3>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
        {shields.map(([ic,t,sb,body]) => (
          <div key={t} className="border border-gray-200 rounded-xl p-4">
            <div className="text-xl">{ic}</div>
            <p className="font-bold text-brand-navy text-[14px] mt-1.5">{t}</p>
            <p className="text-[11.5px] text-gray-500 mt-1">{sb}</p>
            <p className="text-[12.5px] text-gray-700 mt-2 pt-2 border-t border-dashed border-gray-200">{body}</p>
          </div>
        ))}
      </div>
    </section>
  )
}

function SectionThree() {
  return (
    <section data-ch="ch3" className="bg-white border border-gray-200 rounded-2xl p-5 md:p-8 mb-6">
      <ChapterHead num="三" title="《药品管理法实施条例》第四十八条" en="Implementation Regulations Article 48" />
      <ConclusionBar risk="ok" concl="个人自用跨境药品通道具备「法律＋行政法规」双层依据，以「自用」与「合理数量」两项原则为边界。" />
      <LawBlock name="《中华人民共和国药品管理法实施条例》第四十八条" meta="行政法规 · 国务院令第〔2026〕360号 · 施行时间：2026年5月15日">
        <p className="text-gray-800">「个人携带、邮寄少量药品进境的，应当以合理自用数量为限，并遵守国家有关个人物品进境管理的规定。」</p>
        <p className="text-gray-600 text-[13px] mt-2"><b className="text-brand-navy">本平台适用：</b>该条确立了「自用」与「合理数量」两项监管原则，构成本平台个人自用跨境药品申报通道的行政法规依据。</p>
      </LawBlock>
      <h3 className="text-[15px] font-bold text-brand-navy mt-6 mb-3">两项原则如何落地</h3>
      <Table head={['原则','认定要求','本平台执行']} card
        rows={[
          [<b className="text-brand-navy" key="a">自用</b>, '须有客观佐证，不能仅凭口头声称患病', '以「患者身份＋既往诊断病历＋合规处方」三方匹配予以证明'],
          [<b className="text-brand-navy" key="b">合理数量</b>, '平台内部风控口径：单次不超过3个月用量、单次订单金额不超过2,000元', '此为平台风控口径，非海关法定限额，最终以海关现场认定为准'],
        ]} />
      <LawBlock name="《中华人民共和国海关法》第二十八条" meta="法律">
        <p className="text-gray-800">「进出口货物应当接受海关查验。海关认为必要时，可以径行开验、复验或者提取货样。」</p>
        <p className="text-gray-600 text-[13px] mt-2"><b className="text-brand-navy">本平台适用：</b>订单按海关个人物品申报程序申报，承运方以真实信息报送，配合查验。清关是否通过，以海关现场认定为准。</p>
      </LawBlock>
      <LawBlock name="《中华人民共和国药品管理法》第六十四条" meta="法律">
        <p className="text-gray-800">「个人自用携带、邮寄的药品，应当符合国家有关个人物品进境管理的规定。」</p>
        <p className="text-gray-600 text-[13px] mt-2"><b className="text-brand-navy">本平台适用：</b>与《实施条例》第48条构成「法律＋行政法规」双层依据。</p>
      </LawBlock>
      <Note tone="warn"><b>◆ 边界提示</b><ul className="ml-4 mt-1 space-y-1"><li>禁止清单药品（麻醉药品、精神药品、疫苗、血液制品等）不得通过本通道申报。</li><li>3个月用量为平台内部风控口径，并非海关法定限额。</li><li>清关结果以海关认定为准，平台不作任何「必然通过」的承诺。</li></ul></Note>
    </section>
  )
}

function ChapterHead({ num, title, en }: { num: string; title: string; en: string }) {
  return (
    <div className="flex items-start gap-3 mb-4">
      <span className="w-10 h-10 rounded-xl bg-brand-navy text-brand-gold font-extrabold flex items-center justify-center text-[16px] shrink-0">{num}</span>
      <div><h2 className="text-[18px] md:text-[20px] font-bold text-brand-navy leading-tight">{title}</h2><p className="text-[12px] text-gray-400 mt-0.5">{en}</p></div>
    </div>
  )
}

function SectionFour() {
  return (
    <section data-ch="ch4" className="bg-white border border-gray-200 rounded-2xl p-5 md:p-8 mb-6">
      <ChapterHead num="四" title="清关实操：五步执行与材料流转" en="Clearance Practice: Five Steps" />
      <ConclusionBar risk="ok" concl="将「人、病、药、审、运」五个环节串联，每一份申报均有对应材料支撑，实现各环节留痕。" />
      <p className="text-[14px] text-gray-600 leading-relaxed">海关认定「自用」须有客观佐证。本平台将「人、病、药、审、运」五个环节串联，使每一份申报均有对应材料支撑。</p>
      <div className="grid grid-cols-2 md:grid-cols-5 gap-2 my-5">
        {[['1','人 · 身份','实名认证＋身份证'],['2','病 · 诊断','既往诊断病历'],['3','药 · 处方','正规医院处方'],['4','审 · 审核','香港处方单＋购药单'],['5','运 · 申报','报关单与完税凭证']].map(([n,t,d]) => (
          <div key={n} className="border border-gray-200 rounded-xl p-3 text-center">
            <span className="inline-flex w-6 h-6 rounded-full bg-brand-navy text-brand-gold font-bold text-[12px] items-center justify-center">{n}</span>
            <p className="font-bold text-brand-navy text-[13px] mt-1.5">{t}</p>
            <p className="text-[11.5px] text-gray-500 mt-0.5">{d}</p>
          </div>
        ))}
      </div>
      <Table head={['步骤','要素','刚性佐证','本平台执行动作','对应法规依据']}
        rows={[
          ['① 人','身份','本人身份（实名认证＋身份证正反面）','实名注册，购药人与收件人一致；身份证仅用于清关','《个人信息保护法》第13、17条；《药品管理法》第64条'],
          ['② 病','诊断','既往诊断病历与诊断记录','复诊环节提交既往诊断资料，医生评估是否符合复诊条件','《互联网诊疗管理办法》第16条'],
          ['③ 药','处方','正规医院处方','经备案的接诊医生亲自开具内地处方','《互联网诊疗管理办法》第17条；《药品管理法》第14条'],
          ['④ 审','审核','香港处方单＋购药单（含价格）','华兴药行药剂师审核处方，核对药品与诊断一致性后调配','《药品管理法实施条例》第48条；香港《药剂业及毒药条例》'],
          ['⑤ 运','申报','报关单与完税凭证','物流商以个人自用物品申报进境、完税，全程轨迹可查','《海关法》第28条；个人物品进境监管规定'],
        ]} />
      <h3 className="text-[15px] font-bold text-brand-navy mt-6 mb-3">清关材料如何形成与流转</h3>
      <Table head={['材料','来源','用途','留存与删除']} card
        rows={[
          [<b className="text-brand-navy" key="a">身份证正反面</b>,'用户端上传','清关身份核验','加密存储，配药清关完成后30天删除'],
          [<b className="text-brand-navy" key="b">病历与诊断记录</b>,'复诊环节提交','证明「自用」与用药需求','由信兴互联网医院按病历留存期限管理'],
          [<b className="text-brand-navy" key="c">香港处方单</b>,'接诊医生开具','药房调配与清关佐证','随订单留存，可查可追溯'],
          [<b className="text-brand-navy" key="d">购药单（含价格）</b>,'华兴药行出具','完税申报依据','随订单留存，可查可追溯'],
        ]} />
    </section>
  )
}

function SectionFive() {
  return (
    <section data-ch="ch5" className="bg-white border border-gray-200 rounded-2xl p-5 md:p-8 mb-6">
      <ChapterHead num="五" title="信兴互联网医院资质与诊疗边界" en="Xinxing Internet Hospital Qualification" />
      <ConclusionBar risk="ok" concl="信兴是香港医生接入内地合规体系的关键节点，使香港医生能在内地法律框架内合法接诊、开方。" />
      <p className="text-[14px] text-gray-600 leading-relaxed">广州南沙信兴互联网医院是「港医港药」闭环的内地医疗合规锚点：香港医生的远程复诊，通过这家持牌互联网医院落地为可监管、可追溯的医疗服务，处方由此在内地合规体系内生效。</p>
      <LawBlock name="《互联网医院管理办法（试行）》第三条" meta="部门规章（规范性文件）">
        <p className="text-gray-800">「本办法所称互联网医院包括作为实体医疗机构第二名称的互联网医院，以及依托实体医疗机构独立设置的互联网医院。」</p>
        <p className="text-gray-600 text-[13px] mt-2"><b className="text-brand-navy">本平台适用：</b>信兴互联网医院属依此规定设立、持有互联网医院执业许可的医疗机构，是开展互联网诊疗活动的法定主体。</p>
      </LawBlock>
      <LawBlock name="《互联网诊疗管理办法（试行）》第三条" meta="部门规章（规范性文件）">
        <p className="text-gray-800">「国家对互联网诊疗活动实行准入管理。医疗机构开展互联网诊疗活动，应当具备相应的执业资质。」</p>
        <p className="text-gray-600 text-[13px] mt-2"><b className="text-brand-navy">本平台适用：</b>诊疗行为由持牌医疗机构承接，本平台运营方不直接从事诊疗。</p>
      </LawBlock>
      <h3 className="text-[15px] font-bold text-brand-navy mt-6 mb-3">诊疗边界（合规红线）</h3>
      <Table head={['项目','法定要求','信兴的执行']} card
        rows={[
          [<b className="text-brand-navy" key="a">复诊为主</b>,'《互联网诊疗管理办法》第16条：在线开展部分常见病、慢性病复诊','用户提交既往诊断病历，医生评估是否符合复诊条件'],
          [<b className="text-brand-navy" key="b">先方后药</b>,'《药品管理法》第14条：药品经营企业凭处方调配处方药品','先问诊评估，医生本人开具处方后方可进入配药环节'],
          [<b className="text-brand-navy" key="c">处方本人开</b>,'《互联网诊疗管理办法》第17条：处方应由接诊医师本人开具，严禁 AI 自动生成','AI 仅作辅助，处方由备案医师本人确认'],
          [<b className="text-brand-navy" key="d">记录留存</b>,'《互联网诊疗监管细则（试行）》第19、20条：病历、问诊记录按规定期限保存','按监管细则要求留存病历与视频记录'],
        ]} />
    </section>
  )
}

function SectionSix() {
  return (
    <section data-ch="ch6" className="bg-white border border-gray-200 rounded-2xl p-5 md:p-8 mb-6">
      <ChapterHead num="六" title="独立体系：与「港澳药械通」的区分" en='Distinct from "HK-Macau Drug Connect"' />
      <ConclusionBar risk="red" concl="港壹医走「个人自用药品跨境申报」独立通道，与「港澳药械通」是两套不同体系，不得混同表述。" />
      <p className="text-[14px] text-gray-600 leading-relaxed">须明确区分：港壹医走的是「个人自用药品跨境申报」独立通道，与「港澳药械通」是两套不同的政策体系与业务路径，不得混同表述。</p>
      <Table head={['对比维度','港壹医（本平台）','港澳药械通']} card
        rows={[
          [<b className="text-brand-navy" key="a">政策依据</b>,'《药品管理法实施条例》第48条：个人自用、合理数量','指定医疗机构进口临床急需药品/器械的政策安排'],
          [<b className="text-brand-navy" key="b">适用主体</b>,'患者个人','指定的医疗机构'],
          [<b className="text-brand-navy" key="c">药品去向</b>,'邮寄至患者个人，用于自用','用于指定医疗机构内的临床使用'],
          [<b className="text-brand-navy" key="d">监管侧重</b>,'海关个人物品进境管理＋自用合理性认定','医疗机构进口审批与临床使用监管'],
          [<b className="text-brand-navy" key="e">业务性质</b>,'面向个人的跨境药品服务通道','面向医疗机构的临床急需药械进口'],
        ]} />
      <Note tone="warn"><b>◆ 表述纪律</b><ul className="ml-4 mt-1 space-y-1"><li>对外沟通中不得将港壹医表述为「港澳药械通体系」或「依托药械通通道」。</li><li>港壹医是依据《药品管理法实施条例》第48条建立的独立个人自用跨境药品申报体系。</li><li>两者在政策依据、适用主体、药品去向三个层面均不相同。</li></ul></Note>
    </section>
  )
}

function SectionSeven() {
  return (
    <section data-ch="ch7" className="bg-white border border-gray-200 rounded-2xl p-5 md:p-8 mb-6">
      <ChapterHead num="七" title="医生内地行医权：法律论证" en="Doctors' Mainland Practice Right" />
      <ConclusionBar risk="ok" concl="接诊医生经短期执业备案在内地合法接诊开方，非「无资格行医」，是两条执业路径的依法衔接。" />
      <p className="text-[14px] text-gray-600 leading-relaxed">本平台接诊医生为香港法定注册医生，经内地相关法规允许的路径完成执业备案后，在内地法律框架内合法接诊、合法开方。这不是「无证行医」，而是两条执业路径的依法衔接。</p>
      <h3 className="text-[15px] font-bold text-brand-navy mt-6 mb-3">第一层：内地行医的法律身份来源</h3>
      <LawBlock name="《中华人民共和国医师法》第十四条" meta="法律（原《执业医师法》，2021年修订）">
        <p className="text-gray-800">「医师经注册后，可以在医疗卫生机构中按照注册的执业地点、执业类别、执业范围执业……未经注册取得医师执业证书，不得从事医师执业活动。」</p>
        <p className="text-gray-600 text-[13px] mt-2"><b className="text-brand-navy">本平台适用：</b>该条确立了「注册取得执业资格、按执业地点执业」的基本规则，是判断任何医师（含境外医师）在内地行医合法性的基准。</p>
      </LawBlock>
      <LawBlock name="《医师执业注册管理办法》第七条" meta="部门规章">
        <p className="text-gray-800">「医师执业注册内容包括：执业地点、执业类别、执业范围。」</p>
        <p className="text-gray-600 text-[13px] mt-2"><b className="text-brand-navy">本平台适用：</b>境外医师在内地执业，须依法办理执业地点登记或备案，使执业地点落入内地持牌医疗机构之内。</p>
      </LawBlock>
      <h3 className="text-[15px] font-bold text-brand-navy mt-6 mb-3">第二层：香港医师在内地执业的具体安排</h3>
      <LawBlock name="CEPA 框架下《有关医疗服务内地法律法规》短期执业条款" meta="区域经贸安排配套法规">
        <p className="text-gray-600 text-[13px]"><b className="text-brand-navy">核心规定：</b>香港法定注册的医疗卫生专业人员，可在内地短期执业，每次最长期限为3年，期满可重新办理；不需参加国家医师资格考试。</p>
      </LawBlock>
      <LawBlock name="《粤港澳大湾区药品医疗器械监管创新发展工作方案》相关条款" meta="国家药监局等八部门文件">
        <p className="text-gray-600 text-[13px]"><b className="text-brand-navy">核心规定：</b>支持港澳医疗卫生服务提供主体在大湾区内地城市设立医疗机构、开展医疗服务合作。</p>
      </LawBlock>
      <Note tone="info"><b>◆ 关键提示</b><ul className="ml-4 mt-1 space-y-1"><li>是「短期执业」，不是「参加内地考试」。</li><li>符合条件的香港注册医生免参加国家医师资格考试，每次备案最长3年。</li></ul></Note>
    </section>
  )
}

function SectionEight() {
  return (
    <section data-ch="ch8" className="bg-white border border-gray-200 rounded-2xl p-5 md:p-8 mb-6">
      <ChapterHead num="八" title="内地执业权形成：备案流程与条件" en="Practice Right Formation & Filing Process" />
      <ConclusionBar risk="ok" concl="内地行医权由四项法定条件叠加形成，四者齐备处方方具内地合规效力。" />
      <p className="text-[14px] text-gray-600 leading-relaxed">医生的「内地行医权」并非自动取得，而是由四项法定条件叠加形成：香港法定注册身份、内地执业地点备案、内地执业地点落在信兴互联网医院、本人信息可在国家注册系统查询。</p>
      <LawBlock name="《互联网诊疗管理办法（试行）》第十四条" meta="部门规章（规范性文件）">
        <p className="text-gray-800">「开展互联网诊疗活动的医师、护士应当能够在国家医师、护士电子注册系统中查询。」</p>
        <p className="text-gray-600 text-[13px] mt-2"><b className="text-brand-navy">本平台适用：</b>这是处方具备内地合规效力的必要条件。</p>
      </LawBlock>
      <h3 className="text-[15px] font-bold text-brand-navy mt-6 mb-3">执业权形成的四项条件</h3>
      <Table head={['序号','条件','法定要求','本平台做法']} card
        rows={[
          ['①',<b className="text-brand-navy" key="a">香港法定注册</b>,'持有香港合法行医资格','仅纳入已核实香港注册资格的医生'],
          ['②',<b className="text-brand-navy" key="b">内地执业备案</b>,'依 CEPA 短期执业安排，每次最长3年','备案凭证留档，到期前重新办理'],
          ['③',<b className="text-brand-navy" key="c">执业地点登记</b>,'《医师执业注册管理办法》第7条：执业地点须明确登记','执业地点登记于广州南沙信兴互联网医院'],
          ['④',<b className="text-brand-navy" key="d">系统可查询</b>,'《互联网诊疗管理办法》第14条：可在国家电子注册系统查询','接诊前核验注册系统可查状态'],
        ]} />
      <h3 className="text-[15px] font-bold text-brand-navy mt-6 mb-3">备案流程</h3>
      <ol className="space-y-2 mt-2">
        {['资格核验：核验医生香港法定注册资格','执业备案：办理内地执业地点备案，每次最长期限3年','地点登记：将执业地点登记于广州南沙信兴互联网医院','上线接诊：信息可查后，方可在信兴体系内接诊并本人开具处方'].map((s, i) => (
          <li key={i} className="flex gap-3 text-[13.5px]"><span className="shrink-0 w-5 h-5 rounded bg-amber-50 text-brand-navy font-bold text-[11px] flex items-center justify-center">{i + 1}</span><span>{s}</span></li>
        ))}
      </ol>
    </section>
  )
}

function SectionNine() {
  return (
    <section data-ch="ch9" className="bg-white border border-gray-200 rounded-2xl p-5 md:p-8 mb-6">
      <ChapterHead num="九" title="双轨处方：两地处方的法律定位" en="Dual-Track Prescriptions" />
      <ConclusionBar risk="ok" concl="同一医生依同一病历开具双轨处方，避免药品与剂量错配，是整条服务链成立的前提。" />
      <p className="text-[14px] text-gray-600 leading-relaxed">同一位接诊医生、依据同一份病历，在信兴体系内亲自开具内地处方，并依同一问诊结论开具供香港药房执行的香港处方。两条处方相互对应，避免药品与剂量错配。</p>
      <LawBlock name="《互联网诊疗管理办法（试行）》第十七条" meta="部门规章（规范性文件）">
        <p className="text-gray-800">「医疗机构开展互联网诊疗活动应当严格遵守《处方管理办法》，由接诊医师本人开具处方，严禁使用人工智能等自动生成处方。」</p>
        <p className="text-gray-600 text-[13px] mt-2"><b className="text-brand-navy">本平台适用：</b>内地处方由接诊医师本人开具，不得由 AI 或他人代开。</p>
      </LawBlock>
      <LawBlock name="《处方管理办法》第二条、第八条" meta="部门规章">
        <p className="text-gray-600 text-[13px]"><b className="text-brand-navy">本平台适用：</b>经备案的医生在信兴医院执业地点内取得相应处方权，其开具的内地处方具备作为患者用药凭证的法律效力。</p>
      </LawBlock>
      <h3 className="text-[15px] font-bold text-brand-navy mt-6 mb-3">双轨处方的衔接</h3>
      <Table head={['处方类型','开具主体','执行主体','作用']} card
        rows={[
          [<b className="text-brand-navy" key="a">内地处方</b>,'经备案的接诊医生本人，在信兴体系内开具','由信兴互联网医院承接并留档','在内地合规体系内生效，作为清关「自用」佐证的来源之一'],
          [<b className="text-brand-navy" key="b">香港处方</b>,'同一位接诊医生，依同一份问诊结论开具','由华兴药行药剂师审核调配','供香港注册药房执行配药，与内地处方内容对应'],
        ]} />
    </section>
  )
}

function SectionTen() {
  return (
    <section data-ch="ch10" className="bg-white border border-gray-200 rounded-2xl p-5 md:p-8 mb-6">
      <ChapterHead num="十" title="服务范围：面向全国患者的依据" en="Service Scope: Nationwide" />
      <ConclusionBar risk="ok" concl="服务面向全国符合复诊条件的患者，不以户籍或常住地为准入条件，不提供首诊。" />
      <p className="text-[14px] text-gray-600 leading-relaxed">港壹医的服务对象并非「在内地生活的香港人」，而是全国范围内符合复诊条件的患者。其依据在于：服务载体是内地持牌医疗机构，接诊医生已完成内地执业备案。</p>
      <LawBlock name="《互联网诊疗管理办法（试行）》第五条" meta="部门规章（规范性文件）">
        <p className="text-gray-800">「医疗机构开展互联网诊疗活动，应当符合医疗管理相关法律法规和诊疗规范。」</p>
        <p className="text-gray-600 text-[13px] mt-2"><b className="text-brand-navy">本平台适用：</b>服务以持牌互联网医院为载体开展，不以户籍或常住地作为准入条件。</p>
      </LawBlock>
      <LawBlock name="《互联网诊疗管理办法（试行）》第十六条" meta="部门规章（规范性文件）">
        <p className="text-gray-800">「医疗机构在线开展部分常见病、慢性病复诊时，医师应当掌握患者病历资料……可以针对相同诊断进行复诊。」</p>
        <p className="text-gray-600 text-[13px] mt-2"><b className="text-brand-navy">本平台适用：</b>患者是否可获服务，取决于是否符合复诊条件并提供既往诊断资料，与所在地无关。</p>
      </LawBlock>
      <h3 className="text-[15px] font-bold text-brand-navy mt-6 mb-3">接诊地域边界</h3>
      <Table head={['维度','说明']} card
        rows={[
          [<b className="text-brand-navy" key="a">服务人群</b>,'全国范围内符合复诊条件的患者 — 不限香港居民、不限大湾区居民'],
          [<b className="text-brand-navy" key="b">患者所在地</b>,'患者可在境内任一地点通过线上完成复诊 — 不要求身处香港或大湾区'],
          [<b className="text-brand-navy" key="c">药品送达</b>,'按个人自用、合理数量申报，清关后配送至境内地址 — 不走商业进口'],
          [<b className="text-brand-navy" key="d">限制条件</b>,'仅限复诊、须提供既往诊断资料、药品须在允许范围内 — 不提供首诊'],
        ]} />
    </section>
  )
}

function SectionEleven() {
  return (
    <section data-ch="ch11" className="bg-white border border-gray-200 rounded-2xl p-5 md:p-8 mb-6">
      <ChapterHead num="十一" title="物流商：合规承运的法规依据" en="Logistics Partner Compliance" />
      <ConclusionBar risk="warn" concl="物流商须具报关资质、如实申报、全程留痕；平台不承诺清关必然通过。" />
      <p className="text-[14px] text-gray-600 leading-relaxed">物流商是闭环的最后一环。处方开具、药房配药完成后，药品能否合法进境，取决于承运方是否依海关程序如实申报。</p>
      <LawBlock name="《中华人民共和国海关法》第十条" meta="法律">
        <p className="text-gray-800">「进出口货物收发货人、报关企业办理报关手续，必须依法经海关注册登记。未依法经海关注册登记，不得从事报关业务。」</p>
        <p className="text-gray-600 text-[13px] mt-2"><b className="text-brand-navy">本平台适用：</b>承运方须具备报关资质或委托具备报关资质的主体办理申报。</p>
      </LawBlock>
      <LawBlock name="《中华人民共和国海关对进出境个人邮递物品监管办法》" meta="海关规章">
        <p className="text-gray-600 text-[13px]"><b className="text-brand-navy">本平台适用：</b>物流商以「个人自用物品」名义申报，随附处方、购药单等材料，完税并保留全程轨迹。</p>
      </LawBlock>
      <h3 className="text-[15px] font-bold text-brand-navy mt-6 mb-3">物流商准入要求</h3>
      <Table head={['要求','依据','本平台约定']} card
        rows={[
          [<b className="text-brand-navy" key="a">报关资质</b>,'《海关法》第10条（须依法注册登记）','核验报关单位注册登记证书'],
          [<b className="text-brand-navy" key="b">如实申报</b>,'《海关法》第28条（接受查验）','不得虚假申报、不得规避监管'],
          [<b className="text-brand-navy" key="c">轨迹可查</b>,'个人物品进境管理规定','提供全程物流轨迹与签收凭证'],
          [<b className="text-brand-navy" key="d">隐私脱敏</b>,'《个人信息保护法》第21条（委托处理）','按最小必要原则接触信息'],
        ]} />
    </section>
  )
}

function SectionTwelve() {
  return (
    <section data-ch="ch12" className="bg-white border border-gray-200 rounded-2xl p-5 md:p-8 mb-6">
      <ChapterHead num="十二" title="资质文件清单与合作对接" en="Credential List & Cooperation" />
      <ConclusionBar risk="ok" concl="六类资质文件可提供脱敏版本供核验，如需原件可预约线下尽调。" />
      <p className="text-[14px] text-gray-600 leading-relaxed">本文件为机制说明，具体资质的真实性以主管部门公开信息及平台留档为准。合作前平台可向合作方提供以下材料的脱敏版本供核验。</p>
      <h3 className="text-[15px] font-bold text-brand-navy mt-6 mb-3">资质文件清单</h3>
      <Table head={['序号','文件名称','对应主体','用途']} card
        rows={[
          ['1','互联网医院执业许可证（复印件）','广州南沙信兴互联网医院','证明医疗机构执业资质'],
          ['2','香港医生执业备案相关凭证','医生团体','证明内地执业备案有效'],
          ['3','香港药房经营资质文件','大湾区香港华兴药行有限公司','证明药房经营资格'],
          ['4','ICP 许可证','平台运营方','经营性互联网信息服务资质'],
          ['5','互联网药品信息服务备案凭证','平台运营方','药品信息服务备案'],
          ['6','相关保险保单摘要（如适用）','各责任主体','医疗责任风险保障'],
        ]} />
      <h3 className="text-[15px] font-bold text-brand-navy mt-6 mb-3">五大主体与合作对接</h3>
      <Table head={['主体类别','主体名称','对接内容']} card
        rows={[
          [<b className="text-brand-navy" key="a">平台运营</b>,'大湾区生命科技有限公司','渠道合作与商务事宜'],
          [<b className="text-brand-navy" key="b">医疗机构</b>,'广州南沙信兴互联网医院','医疗机构合作事宜'],
          [<b className="text-brand-navy" key="c">药品供应</b>,'大湾区香港华兴药行有限公司','药品供应链与清关材料'],
          [<b className="text-brand-navy" key="d">医生团体</b>,'医生团体（香港注册＋内地备案）','医生资源与学科合作'],
          [<b className="text-brand-navy" key="e">物流承运</b>,'物流商','物流与清关事宜'],
        ]} />
    </section>
  )
}

function SectionThirteen() {
  return (
    <section data-ch="ch13" className="bg-white border border-gray-200 rounded-2xl p-5 md:p-8 mb-6">
      <ChapterHead num="十三" title="免责声明与版本说明" en="Disclaimer & Version" />
      <ConclusionBar risk="warn" concl="本文件不构成医疗建议、诊疗邀约或药品疗效保证；具体条款以双方签署的正式协议为准。" />
      <Note tone="warn"><b>重要提示</b><ul className="ml-4 mt-1 space-y-1">
        <li>本文件为合作模式与合规机制说明，不构成医疗建议、诊疗邀约或药品疗效保证。</li>
        <li>文中所述法规条款与资质信息以主管部门最新规定为准。</li>
        <li>平台不承诺清关必然通过，清关结果以海关对「合理自用」的认定为准。</li>
        <li>具体合作条款、分润机制、服务范围，以双方签署的正式协议为准。</li>
        <li>禁止清单药品（麻醉药品、精神药品、疫苗、血液制品等）不在本服务范围内。</li>
      </ul></Note>
      <h3 className="text-[15px] font-bold text-brand-navy mt-6 mb-3">版本说明</h3>
      <p className="text-[14px] text-gray-600 leading-relaxed">版本：<b>v5.1</b>。本文件为公文式合规说明，全文逐项标注法规全称与条款。大湾区生命科技已就港医港药闭环的合规架构与主管部门及法律团队反复论证，并以技术手段实现全程可监管、可溯源。</p>
    </section>
  )
}

function SectionApp1() {
  return (
    <section data-ch="app1" className="bg-white border border-gray-200 rounded-2xl p-5 md:p-8 mb-6">
      <ChapterHead num="附一" title="跨境支付：不占个人外汇额度" en="Appendix 1: Cross-Border Payment" />
      <ConclusionBar risk="ok" concl="蚂蚁国际（持牌）凭真实订单电子信息办理结售汇，不占用个人年度5万美元便利化额度。" />
      <p className="text-[14px] text-gray-600 leading-relaxed">港壹医引入蚂蚁集团旗下蚂蚁国际（Antom／支付宝跨境支付体系）作为持牌跨境支付通道。用户端以人民币支付，结算为港币至香港持牌药房（华兴药行）账户。</p>
      <Note tone="info"><b>资金流：</b>用户人民币支付 → 蚂蚁跨境支付（持牌）→ 银行端真实订单购汇 → 港币结算至香港药房账户 → 药房配药清关</Note>
      <h3 className="text-[15px] font-bold text-brand-navy mt-6 mb-3">「不占用个人外汇额度」的合规依据</h3>
      <Table head={['法律与监管文件','要点']} card
        rows={[
          [<b className="text-brand-navy" key="a">《经常项目外汇业务指引（2020年版）》第54、55、56条</b>,'个人年度便利化额度为每人每年等值5万美元；凭真实交易电子信息办理经常项目结售汇，不占用年度便利化额度'],
          [<b className="text-brand-navy" key="b">《关于支持贸易新业态发展的通知》（汇发〔2020〕11号）</b>,'境内个人办理跨境电子商务项下结售汇，提供交易电子信息的，不占用个人年度便利化额度'],
          [<b className="text-brand-navy" key="c">《支付机构外汇业务管理办法》（汇发〔2019〕13号）</b>,'支付机构凭交易电子信息办理结售汇，逐笔还原、逐笔申报'],
          [<b className="text-brand-navy" key="d">《关于进一步优化跨境人民币政策 支持稳外贸稳外资的通知》（2020）</b>,'支持经常项目下跨境人民币结算，凭电子单证办理'],
        ]} />
      <p className="text-[14px] text-gray-600 leading-relaxed"><b className="text-brand-navy">本场景适用逻辑：</b>用户支付对应真实问诊订单＋医生处方＋香港药房出药＋清关申报，属「经常项目－服务与货物贸易」真实交易，不触发个人5万美元购汇额度扣减。</p>
      <Note tone="gold"><b>◆ 注：</b>额度不扣减的前提是「真实交易＋逐笔可追溯」。如监管认定交易背景不实，则不适用该通道。</Note>
    </section>
  )
}

function SectionApp2() {
  return (
    <section data-ch="app2" className="bg-white border border-gray-200 rounded-2xl p-5 md:p-8 mb-6">
      <ChapterHead num="附二" title="数据合规与个人信息处理依据" en="Appendix 2: Data Compliance" />
      <ConclusionBar risk="ok" concl="逐项落实「最小必要、知情同意、单独同意、限定留存」四项要求。" />
      <p className="text-[14px] text-gray-600 leading-relaxed">跨境药品服务涉及患者身份信息、病历与诊断记录、处方信息向境外药房流转。平台的处理活动以《个人信息保护法》为基准。</p>
      <Table head={['环节','涉及信息','法律依据','平台执行']} card
        rows={[
          [<b className="text-brand-navy" key="a">实名注册</b>,'姓名、手机号、身份证明','《个人信息保护法》第13条','仅收集完成服务所必需的信息'],
          [<b className="text-brand-navy" key="b">身份核验</b>,'身份证正反面','第6条（最小必要）、第17条（告知）','加密存储，仅用于清关'],
          [<b className="text-brand-navy" key="c">病历留档</b>,'诊断记录、问诊视频','第13条；《互联网诊疗监管细则》','由信兴互联网医院按监管期限留存'],
          [<b className="text-brand-navy" key="d">境外提供</b>,'处方、病历流转至香港药房','第39条（向境外提供须单独同意）','单独弹窗取得同意，签署单独同意书'],
          [<b className="text-brand-navy" key="e">委托处理</b>,'物流商接触必要信息','第21条（委托处理）','按最小必要原则，协议约束用途'],
          [<b className="text-brand-navy" key="f">删除机制</b>,'身份证等敏感信息','第47条（实现目的后删除）','配药清关完成后30天删除'],
        ]} />
      <Note tone="warn"><b>◆ 敏感个人信息提示</b><ul className="ml-4 mt-1 space-y-1"><li>身份证正反面、病历与诊断记录、处方信息属于敏感个人信息，适用《个人信息保护法》第28至第32条更严格要求。</li><li>平台设置独立告知页与单独同意环节，用户未同意前不向境外药房提供任何可识别个人信息。</li></ul></Note>
    </section>
  )
}

function SectionApp3() {
  return (
    <section data-ch="app3" className="bg-white border border-gray-200 rounded-2xl p-5 md:p-8 mb-6">
      <ChapterHead num="附三" title="处方流转与授权依据" en="Appendix 3: Prescription Flow" />
      <ConclusionBar risk="ok" concl="患者须事先签署《处方流转授权书》，未经授权不得用于约定目的之外。" />
      <p className="text-[14px] text-gray-600 leading-relaxed">处方是整条服务链的第一张凭证，也是海关认定「自用」的核心佐证。</p>
      <Table head={['环节','主体','动作','合规点']} card
        rows={[
          [<b className="text-brand-navy" key="a">开具</b>,'接诊医生（双执业）','本人依据病历开具内地处方','《互联网诊疗管理办法》第17条；《处方管理办法》第8条'],
          [<b className="text-brand-navy" key="b">承接</b>,'信兴互联网医院','处方留档，作为医疗文书保存','《互联网诊疗监管细则》第19、20条'],
          [<b className="text-brand-navy" key="c">流转授权</b>,'患者','签署处方流转授权书，同意转交药房','《个人信息保护法》第13、39条'],
          [<b className="text-brand-navy" key="d">调配</b>,'华兴药行药剂师','审核处方、核对药品与诊断一致性','《药品管理法实施条例》第48条；香港《药剂业及毒药条例》'],
          [<b className="text-brand-navy" key="e">佐证</b>,'海关清关','作为「正规医院处方」佐证材料','《药品管理法》第64条；《实施条例》第48条'],
        ]} />
      <Note tone="info"><b>◆ 流转授权要点</b><ul className="ml-4 mt-1 space-y-1"><li>患者须事先签署《电子处方知情同意与流转授权书》。</li><li>未经患者授权，平台不得将处方用于约定目的之外的任何用途。</li><li>处方信息流转全程加密，药房仅可读取与其调配职责相关的字段。</li></ul></Note>
    </section>
  )
}

function SectionApp4() {
  const laws = [
    ['法律','《药品管理法》','第14、64条','药品经营凭处方调配；个人自用进境药品管理属性'],
    ['法律','《医师法》（原《执业医师法》）','第14条','注册取得执业资格、按执业地点执业'],
    ['法律','《海关法》','第10、28条','报关主体须注册登记；进出境货物接受查验'],
    ['法律','《个人信息保护法》','第6、13、17、21、23、28-32、39、47条','合法性基础、最小必要、向境外提供、删除等'],
    ['法律','《数据安全法》','第27条','数据处理活动的安全义务'],
    ['行政法规','《药品管理法实施条例》','第48条','个人携带、邮寄少量药品进境以合理自用为限'],
    ['部门规章','《互联网诊疗管理办法（试行）》','第3、5、14、16、17条','互联网诊疗准入、复诊条件、医师可查、处方本人开'],
    ['部门规章','《互联网医院管理办法（试行）》','第3、9、21条','互联网医院的定义与设立、医师管理等'],
    ['部门规章','《医师执业注册管理办法》','第7条','执业注册内容含执业地点'],
    ['部门规章','《处方管理办法》','第2、8条','处方的定义与医师处方权'],
    ['部门规章','《互联网诊疗监管细则（试行）》','第19、20条','病历与问诊记录的留存期限'],
    ['海关规章','《海关对进出境个人邮递物品监管办法》','—','个人邮寄进境物品以自用、合理数量为限'],
    ['规范性文件','《经常项目外汇业务指引（2020年版）》','第54、55、56条','个人经常项目结售汇与便利化额度'],
    ['区域经贸安排','CEPA 有关医疗服务内地法律法规','短期执业条款','香港注册医生可短期执业，最长3年，免国家医师资格考试'],
    ['部门文件','《粤港澳大湾区药品医疗器械监管创新发展工作方案》','相关条款','支持港澳医疗服务主体在大湾区内地城市执业合作'],
  ]
  return (
    <section data-ch="app4" className="bg-white border border-gray-200 rounded-2xl p-5 md:p-8 mb-6">
      <ChapterHead num="附四" title="法规索引（按层级）" en="Appendix 4: Legal Index" />
      <ConclusionBar risk="ok" concl="全文引用的法规依据按法律层级汇总，便于尽调查阅。" />
      <p className="text-[14px] text-gray-600 leading-relaxed">为便于合作方尽调查阅，以下按法律层级汇总本文件引用的全部法规依据。具体条款以主管部门当期公布的正式文本为准。</p>
      <div className="overflow-x-auto my-4 rounded-xl border border-gray-200">
        <table className="w-full text-[13px]">
          <thead><tr><th className="bg-brand-navy text-white text-left px-4 py-2.5 font-semibold whitespace-nowrap">层级</th><th className="bg-brand-navy text-white text-left px-4 py-2.5 font-semibold">法规全称</th><th className="bg-brand-navy text-white text-left px-4 py-2.5 font-semibold">相关条款</th><th className="bg-brand-navy text-white text-left px-4 py-2.5 font-semibold">作用</th></tr></thead>
          <tbody>
            {laws.map(([lvl, name, cl, role], i) => (
              <tr key={i} className={i % 2 === 0 ? 'bg-white' : 'bg-gray-50'}>
                <td className="px-4 py-2.5 align-top font-semibold text-brand-navy whitespace-nowrap">{lvl}</td>
                <td className="px-4 py-2.5 align-top">{name}</td>
                <td className="px-4 py-2.5 align-top whitespace-nowrap">{cl}</td>
                <td className="px-4 py-2.5 align-top text-gray-600">{role}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  )
}

function SectionApp5() {
  return (
    <section data-ch="app5" className="bg-white border border-gray-200 rounded-2xl p-5 md:p-8 mb-6">
      <ChapterHead num="附五" title="合作模式与对接方式" en="Appendix 5: Cooperation Models" />
      <ConclusionBar risk="ok" concl="三种合作模式＋六步标准流程，责任边界清晰。" />
      <h3 className="text-[15px] font-bold text-brand-navy mb-3">可选合作模式</h3>
      <Table head={['模式','适用对象','对接内容','要点']} card
        rows={[
          [<b className="text-brand-navy" key="a">API 嵌入</b>,'保险机构、健康管理平台','将问诊/处方/药品能力嵌入合作方自有入口','用户留在合作方平台，交易与合规闭环由港壹医承担'],
          [<b className="text-brand-navy" key="b">联合运营</b>,'渠道、康养机构','共同服务客群，合作方负责用户触达与落地','合作方不诊疗、不代开方、不碰货款'],
          [<b className="text-brand-navy" key="c">渠道分销</b>,'药房、经销商','以合作方渠道销售合规药品服务','以正式协议约定分润、服务范围与数据责任'],
        ]} />
      <h3 className="text-[15px] font-bold text-brand-navy mt-6 mb-3">标准合作流程</h3>
      <ol className="space-y-2 mt-2">
        {['意向对接：合作方提出需求，平台提供本文件与资质脱敏材料供初步尽调','资质核验：合作方核验平台五大主体牌照、备案凭证、保险保单等','协议签署：明确合作模式、分润机制、责任边界、数据责任与合规口径','技术对接：API 或入口对接，明确用户信息传递与授权流程','试运行：按合规闭环完成全流程测试，验证处方、清关与支付链路','正式上线：进入常态运营，平台提供对账、客服与合规口径支持'].map((s, i) => (
          <li key={i} className="flex gap-3 text-[13.5px]"><span className="shrink-0 w-5 h-5 rounded bg-amber-50 text-brand-navy font-bold text-[11px] flex items-center justify-center">{i + 1}</span><span>{s}</span></li>
        ))}
      </ol>
    </section>
  )
}
