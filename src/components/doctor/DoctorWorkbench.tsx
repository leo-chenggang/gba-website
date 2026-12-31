'use client'

import { useMemo, useState } from 'react'
import { useAiChat } from '@/context/AiChatContext'
import { Search, Stethoscope, FileText, MessageSquare, ShieldAlert, X, Printer } from 'lucide-react'

// ════════════════════════════════════════════════════════════════
// LC-ONE V4.0 内地医生学术协作工作台（src/components/doctor/DoctorWorkbench.tsx）
// 极简医疗风 · 6 大医学模块 · 四维客观循证 · DDI 矩阵 · 评估简报 · 病例工单
// ════════════════════════════════════════════════════════════════

interface Drug {
  id: number
  slug: string
  diseaseCategory: string
  genericName: string
  genericNameEn?: string | null
  hkBrandName: string
  hkProductName?: string | null
  mainlandBrand?: string | null
  isOriginator: boolean
  manufacturer?: string | null
  certHolder?: string | null
  regNos?: string | null
  legalClass?: string | null
  dosageForm?: string | null
  techIcon?: string | null
  dosageOptions?: string | null
  techSelling?: string | null
  identity?: string | null
  formulation?: string | null
  indication?: string | null
  usage?: string | null
  adverse?: string | null
  interaction?: string | null
  blackBox?: string | null
  specWarning?: string | null
  storageTemp?: string | null
  saltForm?: string | null
  dindNotes?: string | null
  hkRegNoStatus?: string | null
}

interface DdiRule {
  ruleCode: string
  riskLevel: string
  ruleType: string
  drugKeywordA: string
  ingredientKeywordB: string
  clinicalMechanism: string
  suggestedAction?: string | null
  sourceRef?: string | null
}

const CATEGORIES = ['高尿酸/痛风', '高血压', '高血脂', '冠心病/抗栓', '糖尿病']

const RISK_STYLE: Record<string, { badge: string; text: string }> = {
  L3_RED: { badge: 'bg-[#DC2626]', text: '红区 L3 高危' },
  L2_YELLOW: { badge: 'bg-[#D97706]', text: '黄区 L2 中危' },
}

export default function DoctorWorkbench({ drugs, ddiRules }: { drugs: Drug[]; ddiRules: DdiRule[] }) {
  const { openDrawer } = useAiChat()
  const [selectedId, setSelectedId] = useState<number>(drugs[0]?.id ?? 0)
  const [category, setCategory] = useState('')
  const [query, setQuery] = useState('')
  const [showBrief, setShowBrief] = useState(false)
  const [showTicket, setShowTicket] = useState(false)
  const [ticketSubmitting, setTicketSubmitting] = useState(false)
  const [ticketResult, setTicketResult] = useState('')

  const selected = drugs.find((d) => d.id === selectedId) || drugs[0]

  const filtered = useMemo(() => {
    let list = drugs
    if (category) list = list.filter((d) => d.diseaseCategory === category)
    if (query) {
      list = list.filter((d) =>
        [d.genericName, d.hkBrandName, d.mainlandBrand, d.genericNameEn, d.regNos, d.saltForm].some(
          (v) => v && v.toLowerCase().includes(query.toLowerCase())
        )
      )
    }
    return list
  }, [drugs, category, query])

  const relatedDdi = useMemo(() => {
    if (!selected) return []
    const keys = [selected.genericName, selected.hkBrandName, selected.genericNameEn, selected.mainlandBrand].filter(Boolean) as string[]
    return ddiRules.filter((r) => keys.some((k) => r.drugKeywordA.includes(k)))
  }, [selected, ddiRules])

  if (!selected) {
    return <div className="max-w-6xl mx-auto px-4 py-12 text-center text-gray-500">暂无药品数据</div>
  }

  const askAi = () => {
    openDrawer({
      mode: 'doctor',
      drugFamilyId: selected.id,
      initialQuery: `请介绍${selected.hkBrandName}（${selected.genericName}）的临床要点、两地规格差异与联用风险`,
    })
  }

  const submitTicket = async () => {
    setTicketSubmitting(true)
    try {
      const res = await fetch('/api/tickets', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          mode: 'doctor',
          drugFamilyId: selected.id,
          doctorInfo: { name: '', hospital: '', contact: '' },
          messagesJson: JSON.stringify([{ role: 'doctor', content: `学术病例探讨：${selected.hkBrandName}` }]),
        }),
      })
      const data = await res.json()
      setTicketResult(data.ticketNo ? `已发起病例探讨，工单号 ${data.ticketNo}，预计 10 分钟内出具药剂师意见` : '发起失败，请重试')
    } catch {
      setTicketResult('网络异常，请重试')
    } finally {
      setTicketSubmitting(false)
    }
  }

  const moduleSections: { label: string; content: string | null | undefined }[] = [
    { label: '① 身份与注册资质', content: [selected.identity, selected.regNos ? `HK 注册号：${selected.regNos}${selected.hkRegNoStatus && selected.hkRegNoStatus !== 'FROZEN' ? '（待实盒复核）' : ''}` : '', selected.saltForm ? `盐基：${selected.saltForm}` : ''].filter(Boolean).join('；') || null },
    { label: '② 剂型工艺与核心卖点', content: [selected.formulation, selected.techIcon, selected.techSelling].filter(Boolean).join('；') || null },
    { label: '③ 全球权威适应症与指南', content: selected.indication },
    { label: '④ 规范用法与必读科普', content: selected.usage },
    { label: '⑤ 不良反应与安全警示', content: [selected.adverse, selected.blackBox].filter(Boolean).join('\n') || null },
    { label: '⑥ 联用提示·DIND·储存', content: [selected.interaction, selected.dindNotes, selected.storageTemp ? `储存：${selected.storageTemp}` : ''].filter(Boolean).join('\n') || null },
  ]

  return (
    <div className="bg-[#F8FAFC] min-h-screen">
      {/* 顶部栏 */}
      <div className="bg-white border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex items-center gap-2.5">
            <Stethoscope className="w-6 h-6 text-brand-navy" />
            <h1 className="text-xl font-bold text-[#0F172A]">医生学术协作工作台</h1>
          </div>
          <p className="text-xs text-gray-500 mt-1">
            本工作台仅供医疗专业人士学术参考与药学协作，不构成临床处方指令；涉及原研/仿制差异均基于公开四维客观循证，不作商业贬损。
          </p>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-5">
        {/* 检索栏 + 分类 */}
        <div className="flex flex-col sm:flex-row sm:items-center gap-3 mb-4">
          <div className="relative flex-1 max-w-md">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="检索 INN / 内地商品名 / 港版商品名 / HK 注册号 / 盐基"
              className="w-full pl-9 pr-4 py-2.5 rounded-xl border border-gray-200 text-sm focus:outline-none focus:border-brand-navy/40 focus:ring-2 focus:ring-brand-navy/10"
            />
          </div>
          <div className="flex gap-2 flex-wrap">
            <button
              onClick={() => setCategory('')}
              className={`px-3 py-1.5 text-xs rounded-lg transition-colors ${!category ? 'bg-brand-navy text-white' : 'bg-white text-gray-600 border border-gray-200 hover:bg-gray-50'}`}
            >
              全部
            </button>
            {CATEGORIES.map((c) => (
              <button
                key={c}
                onClick={() => setCategory(c)}
                className={`px-3 py-1.5 text-xs rounded-lg transition-colors ${category === c ? 'bg-brand-navy text-white' : 'bg-white text-gray-600 border border-gray-200 hover:bg-gray-50'}`}
              >
                {c}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-[260px_1fr] gap-5">
          {/* 左：药品列表 */}
          <div className="bg-white rounded-xl border border-gray-200 overflow-hidden h-fit">
            <div className="px-4 py-3 border-b border-gray-100 text-sm font-semibold text-[#0F172A]">港版慢病药（{filtered.length}）</div>
            <div className="max-h-[70vh] overflow-y-auto">
              {filtered.length === 0 ? (
                <div className="px-4 py-8 text-center text-sm text-gray-400">暂无匹配药品</div>
              ) : (
                filtered.map((d) => (
                  <button
                    key={d.id}
                    onClick={() => setSelectedId(d.id)}
                    className={`w-full text-left px-4 py-3 border-b border-gray-50 transition-colors ${selectedId === d.id ? 'bg-brand-navy/5 border-l-2 border-l-brand-navy' : 'hover:bg-gray-50'}`}
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-sm font-semibold text-[#0F172A]">{d.hkBrandName}</span>
                      <span className={`text-[10px] px-1.5 py-0.5 rounded ${d.isOriginator ? 'bg-brand-navy/10 text-brand-navy' : 'bg-gray-100 text-gray-500'}`}>
                        {d.isOriginator ? '原研' : '品牌仿制'}
                      </span>
                    </div>
                    <p className="text-xs text-gray-500 mt-0.5 tabular-nums">
                      {d.genericName} · {d.regNos || '—'}
                    </p>
                  </button>
                ))
              )}
            </div>
          </div>

          {/* 右：知识卡 + 操作 */}
          <div className="space-y-4">
            {/* 药品头部 */}
            <div className="bg-white rounded-xl border border-gray-200 p-5">
              <div className="flex flex-wrap items-center gap-2 mb-2">
                <h2 className="text-lg font-bold text-[#0F172A]">{selected.hkBrandName}</h2>
                <span className={`text-[11px] px-2 py-0.5 rounded-full font-semibold ${selected.isOriginator ? 'bg-brand-navy text-white' : 'bg-gray-200 text-gray-600'}`}>
                  {selected.isOriginator ? '原研药 Originator' : '国际大厂品牌仿制药 Branded Generic'}
                </span>
                <span className="text-[11px] px-2 py-0.5 rounded-full bg-gray-100 text-gray-600 font-semibold">
                  HK {selected.legalClass || 'POM'}
                </span>
                {selected.hkRegNoStatus && selected.hkRegNoStatus !== 'FROZEN' && (
                  <span className="text-[11px] px-2 py-0.5 rounded-full bg-[#FEF3C7] text-status-warn border border-dashed border-status-warn/40">
                    注册号待药剂师实盒复核
                  </span>
                )}
              </div>
              <p className="text-sm text-gray-600">
                {selected.genericName}（{selected.genericNameEn || '—'}）
                {selected.mainlandBrand ? ` · 内地对照「${selected.mainlandBrand}」` : ''}
                {selected.dosageOptions ? ` · ${selected.dosageOptions}` : ''}
              </p>
              <p className="text-xs text-gray-400 mt-1">
                {selected.manufacturer ? `药厂：${selected.manufacturer}` : ''}
                {selected.certHolder ? `　持证商：${selected.certHolder}` : ''}
              </p>

              {/* 规格差异强警示 */}
              {selected.specWarning && (
                <div className="mt-3 bg-[#FEF3C7] border border-status-warn/20 rounded-lg p-3 text-sm text-status-warn">
                  ⚠️ {selected.specWarning}
                </div>
              )}

              {/* 操作按钮 */}
              <div className="mt-4 flex flex-wrap gap-2">
                <button onClick={askAi} className="flex items-center gap-1.5 px-4 py-2 text-sm font-semibold text-white bg-brand-navy rounded-lg hover:bg-[#123a66] transition-colors">
                  <Stethoscope className="w-4 h-4" /> AI 学术副驾
                </button>
                <button onClick={() => setShowBrief(true)} className="flex items-center gap-1.5 px-4 py-2 text-sm font-semibold text-brand-navy border border-brand-navy rounded-lg hover:bg-brand-navy/5 transition-colors">
                  <FileText className="w-4 h-4" /> 生成评估简报
                </button>
                <button onClick={() => setShowTicket(true)} className="flex items-center gap-1.5 px-4 py-2 text-sm font-semibold text-brand-navy border border-brand-navy rounded-lg hover:bg-brand-navy/5 transition-colors">
                  <MessageSquare className="w-4 h-4" /> 发起药剂师病例探讨
                </button>
              </div>
            </div>

            {/* 6 大医学模块 */}
            <div className="bg-white rounded-xl border border-gray-200 divide-y divide-gray-100">
              {moduleSections.map((sec, i) =>
                sec.content ? (
                  <div key={i} className="p-4">
                    <h3 className="text-sm font-bold text-brand-navy mb-1.5">{sec.label}</h3>
                    <p className="text-sm text-gray-700 leading-relaxed whitespace-pre-wrap">{sec.content}</p>
                  </div>
                ) : null
              )}
            </div>

            {/* DDI 冲突评级矩阵 */}
            <div className="bg-white rounded-xl border border-gray-200 p-4">
              <h3 className="text-sm font-bold text-[#0F172A] mb-3">同包产品 DDI 冲突评级矩阵</h3>
              {relatedDdi.length === 0 ? (
                <p className="text-sm text-gray-400">该药暂无已录入的联用禁忌规则</p>
              ) : (
                <div className="space-y-2.5">
                  {relatedDdi.map((r) => {
                    const style = RISK_STYLE[r.riskLevel] || { badge: 'bg-gray-400', text: r.riskLevel }
                    return (
                      <div key={r.ruleCode} className="border border-gray-100 rounded-lg p-3">
                        <div className="flex items-center gap-2 mb-1">
                          <span className={`text-[10px] px-2 py-0.5 rounded-full text-white font-semibold ${style.badge}`}>{style.text}</span>
                          <span className="text-xs font-semibold text-[#0F172A]">{r.ruleCode}</span>
                        </div>
                        <p className="text-xs text-gray-600 leading-relaxed">{r.clinicalMechanism}</p>
                        {r.suggestedAction && <p className="text-xs text-status-success mt-1">建议：{r.suggestedAction}</p>}
                        {r.sourceRef && <p className="text-[10px] text-gray-400 mt-1">来源：{r.sourceRef}</p>}
                      </div>
                    )
                  })}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* 评估简报弹窗 */}
      {showBrief && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-black/50" onClick={() => setShowBrief(false)} />
          <div className="relative bg-white rounded-2xl shadow-2xl w-full max-w-2xl max-h-[85vh] overflow-y-auto">
            <div className="px-6 pt-5 pb-4 border-b border-gray-100 flex items-center justify-between">
              <h3 className="text-lg font-bold text-[#0F172A]">港版 SKU 替代与联用安全评估简报</h3>
              <div className="flex items-center gap-2">
                <button onClick={() => window.print()} className="p-2 rounded-lg text-gray-400 hover:text-gray-600"><Printer className="w-5 h-5" /></button>
                <button onClick={() => setShowBrief(false)} className="p-2 rounded-lg text-gray-400 hover:text-gray-600"><X className="w-5 h-5" /></button>
              </div>
            </div>
            <div className="px-6 py-5 space-y-4 text-sm text-gray-700">
              <div>
                <p className="font-bold text-brand-navy mb-1">药品注册身份与两地规格核对</p>
                <p>{selected.hkBrandName}（{selected.genericName}）· {selected.isOriginator ? '原研药' : '国际品牌仿制药'} · HK {selected.regNos} · {selected.legalClass}</p>
                {selected.mainlandBrand && <p>内地对照：{selected.mainlandBrand}</p>}
                {selected.specWarning && <p className="text-status-warn mt-1">⚠️ {selected.specWarning}</p>}
              </div>
              <div>
                <p className="font-bold text-brand-navy mb-1">高危/中危 DDI 与同包冲突扫描</p>
                {relatedDdi.length === 0 ? <p>未命中已录入规则</p> : relatedDdi.map((r) => <p key={r.ruleCode} className="mb-1">· {r.ruleCode}：{r.clinicalMechanism}</p>)}
              </div>
              <div>
                <p className="font-bold text-brand-navy mb-1">关键监测指标与随访建议</p>
                <p className="whitespace-pre-wrap">{selected.adverse || '—'}</p>
                {selected.dindNotes && <p className="text-status-success mt-1">DIND：{selected.dindNotes}</p>}
              </div>
              <div>
                <p className="font-bold text-brand-navy mb-1">官方文献来源</p>
                <p className="text-xs text-gray-500">HK Drug Office {selected.regNos}；FDA/EMA 原厂 SmPC；中国血脂/高血压管理指南</p>
              </div>
              <p className="text-xs text-gray-400 border-t border-gray-100 pt-3">
                本简报仅供医疗专业人士学术参考，不构成临床处方指令；最终以香港注册医生评估为准。
              </p>
            </div>
          </div>
        </div>
      )}

      {/* 病例工单弹窗 */}
      {showTicket && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-black/50" onClick={() => setShowTicket(false)} />
          <div className="relative bg-white rounded-2xl shadow-2xl w-full max-w-md p-6">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-bold text-[#0F172A]">发起药剂师病例探讨</h3>
              <button onClick={() => setShowTicket(false)} className="p-1 rounded-lg text-gray-400 hover:text-gray-600"><X className="w-5 h-5" /></button>
            </div>
            <p className="text-sm text-gray-600 mb-4">
              将把当前药品「{selected.hkBrandName}」的学术上下文同步至香港注册药剂师工作台，预计 10 分钟内出具专业意见。
            </p>
            {ticketResult ? (
              <div className="bg-[#ECFDF5] border border-status-success/20 rounded-xl p-4 text-sm text-status-success">{ticketResult}</div>
            ) : (
              <button
                onClick={submitTicket}
                disabled={ticketSubmitting}
                className="w-full py-2.5 bg-brand-navy text-white font-semibold rounded-xl hover:bg-[#123a66] transition-colors disabled:opacity-50"
              >
                {ticketSubmitting ? '提交中…' : '确认发起病例探讨'}
              </button>
            )}
          </div>
        </div>
      )}
    </div>
  )
}
