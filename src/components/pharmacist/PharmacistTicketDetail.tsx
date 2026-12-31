'use client'

import { useMemo, useState } from 'react'
import { useRouter } from 'next/navigation'
import { ArrowLeft, ShieldAlert, CheckCircle2, XCircle, Stethoscope, Package, UserRound } from 'lucide-react'

// ════════════════════════════════════════════════════════════════
// LC-ONE V4.0 药剂师 HITL 三栏协作详情（src/components/pharmacist/PharmacistTicketDetail.tsx）
// 左：工单上下文/命中 DDI/对话 · 中：AI 草拟 + 药剂师审核签发 · 右：带归属推送商品
// ════════════════════════════════════════════════════════════════

interface Ticket {
  ticketNo: string
  orgCode?: string | null
  orgNameSnapshot?: string | null
  conversationMode: string
  triageLevel?: string | null
  doctorName?: string | null
  doctorHospital?: string | null
  status: string
  assignedPharmacistId?: string | null
  pharmacistFinalNote?: string | null
  pushedSkuIdsJson?: string | null
  aiDraftReply?: string | null
  slaDueAt?: string | null
  createdAt: string
}

interface DrugFamily {
  id: number
  hkBrandName: string
  genericName: string
  adverse?: string | null
  interaction?: string | null
  blackBox?: string | null
}

interface Sku {
  id: number
  code: string
  price: number
  tier?: string | null
}

interface RiskTag {
  ruleCode?: string
  riskLevel?: string
  clinicalMechanism?: string
  suggestedAction?: string
  action?: string
}

export default function PharmacistTicketDetail({
  ticket,
  drugFamily,
  sku,
  riskTags,
  messages,
  candidates,
  currentPharmacistId,
}: {
  ticket: Ticket
  drugFamily: DrugFamily | null
  sku: Sku | null
  riskTags: RiskTag[]
  messages: { role?: string; content?: string }[]
  candidates: (Sku & { drugFamilyId: number; ddiWarning?: string[] | null })[]
  currentPharmacistId: string
}) {
  const router = useRouter()
  const [note, setNote] = useState(ticket.pharmacistFinalNote || '')
  const [pushedIds, setPushedIds] = useState<number[]>(() => {
    try {
      return JSON.parse(ticket.pushedSkuIdsJson || '[]')
    } catch {
      return []
    }
  })
  const [busy, setBusy] = useState(false)

  const aiDraft = useMemo(() => {
    if (ticket.aiDraftReply) return ticket.aiDraftReply
    const parts: string[] = []
    if (drugFamily) parts.push(`药品：${drugFamily.hkBrandName}（${drugFamily.genericName}）`)
    if (riskTags.length > 0) parts.push('联用风险：' + riskTags.map((r) => r.ruleCode).filter(Boolean).join('、'))
    if (drugFamily?.adverse) parts.push('安全提示：' + drugFamily.adverse)
    if (drugFamily?.blackBox) parts.push('黑框警告：' + drugFamily.blackBox)
    return parts.join('\n') || '暂无 AI 参考草拟'
  }, [ticket.aiDraftReply, drugFamily, riskTags])

  const isMine = !ticket.assignedPharmacistId || ticket.assignedPharmacistId === currentPharmacistId

  const patch = async (action: string, extra: Record<string, unknown> = {}) => {
    setBusy(true)
    try {
      const res = await fetch(`/api/pharmacist/tickets/${ticket.ticketNo}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action, ...extra }),
      })
      if (res.ok) {
        router.refresh()
      } else {
        alert('操作失败，请重试')
      }
    } catch {
      alert('网络异常，请重试')
    } finally {
      setBusy(false)
    }
  }

  const togglePush = (id: number) => {
    setPushedIds((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]))
  }

  const triageStyle =
    ticket.triageLevel === 'L3'
      ? 'bg-red-50 text-red-700 border-red-200'
      : ticket.triageLevel === 'L2'
      ? 'bg-amber-50 text-amber-700 border-amber-200'
      : 'bg-emerald-50 text-emerald-700 border-emerald-200'

  const isResolved = ticket.status === 'RESOLVED' || ticket.status === 'REJECTED'

  return (
    <div className="p-6">
      <div className="flex items-center gap-3 mb-5">
        <button onClick={() => router.push('/pharmacist')} className="p-2 rounded-lg text-gray-400 hover:text-gray-600 hover:bg-gray-100">
          <ArrowLeft className="w-5 h-5" />
        </button>
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-lg font-bold text-[#0F172A] font-mono">{ticket.ticketNo}</h1>
            <span className={`text-xs px-2 py-0.5 rounded-full border font-semibold ${triageStyle}`}>{ticket.triageLevel || 'L1'}</span>
          </div>
          <p className="text-xs text-gray-500 mt-0.5">
            {ticket.conversationMode === 'doctor' ? '医生学术病例探讨' : '患者用药安全咨询'}
            {ticket.orgNameSnapshot ? ` · ${ticket.orgNameSnapshot}` : ''}
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-[300px_1fr_280px] gap-4">
        {/* 左：工单上下文 */}
        <div className="space-y-4">
          <div className="bg-white rounded-xl border border-gray-200 p-4">
            <h3 className="text-sm font-bold text-[#0F172A] mb-3 flex items-center gap-1.5">
              <UserRound className="w-4 h-4 text-pharmacist-accent" /> 来源信息
            </h3>
            {ticket.conversationMode === 'doctor' ? (
              <div className="text-sm text-gray-600 space-y-1">
                <p>医生：{ticket.doctorName || '—'}</p>
                <p>机构：{ticket.doctorHospital || '—'}</p>
              </div>
            ) : (
              <div className="text-sm text-gray-600">
                <p>机构码：{ticket.orgCode || '—'}</p>
                {ticket.orgNameSnapshot && <p>联名方：{ticket.orgNameSnapshot}</p>}
              </div>
            )}
            <div className="mt-3 pt-3 border-t border-gray-100 text-xs text-gray-400">
              创建于 {new Date(ticket.createdAt).toLocaleString('zh-CN')}
            </div>
          </div>

          {drugFamily && (
            <div className="bg-white rounded-xl border border-gray-200 p-4">
              <h3 className="text-sm font-bold text-[#0F172A] mb-2">关联药品</h3>
              <p className="text-sm text-gray-700">{drugFamily.hkBrandName}</p>
              <p className="text-xs text-gray-500">{drugFamily.genericName}</p>
            </div>
          )}

          {riskTags.length > 0 && (
            <div className="bg-white rounded-xl border border-gray-200 p-4">
              <h3 className="text-sm font-bold text-[#0F172A] mb-3 flex items-center gap-1.5">
                <ShieldAlert className="w-4 h-4 text-[#DC2626]" /> 命中风险规则
              </h3>
              <div className="space-y-2">
                {riskTags.map((r, i) => (
                  <div key={i} className="text-xs">
                    <span className="font-semibold text-[#DC2626]">{r.ruleCode}</span>
                    {r.clinicalMechanism && <p className="text-gray-600 mt-0.5">{r.clinicalMechanism}</p>}
                  </div>
                ))}
              </div>
            </div>
          )}

          {messages.length > 0 && (
            <div className="bg-white rounded-xl border border-gray-200 p-4">
              <h3 className="text-sm font-bold text-[#0F172A] mb-3">对话记录</h3>
              <div className="space-y-2 max-h-64 overflow-y-auto">
                {messages.map((m, i) => (
                  <div key={i} className="text-xs">
                    <span className="font-semibold text-gray-500">{m.role === 'doctor' ? '医生' : m.role === 'patient' ? '患者' : m.role}：</span>
                    <span className="text-gray-700">{m.content}</span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* 中：审核签发 */}
        <div className="bg-white rounded-xl border border-gray-200 p-5 flex flex-col">
          <h3 className="text-sm font-bold text-[#0F172A] mb-3 flex items-center gap-1.5">
            <Stethoscope className="w-4 h-4 text-pharmacist-accent" /> AI 参考草拟
          </h3>
          <div className="bg-[#F0FDF4] border border-pharmacist-accent/20 rounded-lg p-3 text-sm text-gray-700 whitespace-pre-wrap mb-4">
            {aiDraft}
          </div>

          <h3 className="text-sm font-bold text-[#0F172A] mb-2">药剂师最终意见（签发前必填）</h3>
          <textarea
            value={note}
            onChange={(e) => setNote(e.target.value)}
            disabled={isResolved}
            rows={8}
            placeholder="请输入专业药事意见：审核结论、联用建议、监测指标、随访要点等"
            className="w-full p-3 rounded-xl border border-gray-200 text-sm focus:outline-none focus:border-pharmacist-accent/50 focus:ring-2 focus:ring-pharmacist-accent/10 disabled:bg-gray-50 disabled:text-gray-400"
          />

          <div className="mt-4 flex gap-2">
            {(ticket.status === 'PENDING_TRIAGE' || ticket.status === 'OPEN') && isMine && (
              <button
                onClick={() => patch('claim')}
                disabled={busy}
                className="flex-1 py-2.5 bg-pharmacist-accent text-white font-semibold rounded-xl hover:bg-[#047857] transition-colors disabled:opacity-50"
              >
                接单
              </button>
            )}
            {ticket.status === 'IN_PROGRESS' && isMine && (
              <>
                <button
                  onClick={() => patch('resolve', { pharmacistFinalNote: note, pushedSkuIds: pushedIds })}
                  disabled={busy || !note.trim()}
                  className="flex-1 flex items-center justify-center gap-1.5 py-2.5 bg-pharmacist-accent text-white font-semibold rounded-xl hover:bg-[#047857] transition-colors disabled:opacity-50"
                >
                  <CheckCircle2 className="w-4 h-4" /> 签发
                </button>
                <button
                  onClick={() => patch('reject', { pharmacistFinalNote: note })}
                  disabled={busy || !note.trim()}
                  className="flex-1 flex items-center justify-center gap-1.5 py-2.5 bg-red-50 text-[#DC2626] border border-red-200 font-semibold rounded-xl hover:bg-red-100 transition-colors disabled:opacity-50"
                >
                  <XCircle className="w-4 h-4" /> 退回
                </button>
              </>
            )}
            {isResolved && (
              <div className="w-full py-2.5 text-center text-sm font-semibold text-gray-400">
                工单已{ticket.status === 'RESOLVED' ? '签发' : '退回'}，如需修改请联系管理员
              </div>
            )}
          </div>
        </div>

        {/* 右：推送商品 */}
        <div className="bg-white rounded-xl border border-gray-200 p-4 flex flex-col">
          <h3 className="text-sm font-bold text-[#0F172A] mb-3 flex items-center gap-1.5">
            <Package className="w-4 h-4 text-pharmacist-accent" /> 带归属推送商品
          </h3>
          <p className="text-xs text-gray-400 mb-3">勾选权益包，签发后带 org_code 归属推送至对应 C 端</p>
          <div className="flex-1 space-y-1.5 max-h-[50vh] overflow-y-auto">
            {candidates.length === 0 ? (
              <p className="text-sm text-gray-400">暂无上架权益包</p>
            ) : (
              candidates.map((c) => (
                <label
                  key={c.id}
                  className={`flex items-center gap-2.5 p-2.5 rounded-lg border cursor-pointer transition-colors ${
                    pushedIds.includes(c.id) ? 'border-pharmacist-accent bg-[#F0FDF4]' : 'border-gray-100 hover:bg-gray-50'
                  } ${isResolved ? 'opacity-50 pointer-events-none' : ''}`}
                >
                  <input
                    type="checkbox"
                    checked={pushedIds.includes(c.id)}
                    onChange={() => togglePush(c.id)}
                    disabled={isResolved}
                    className="accent-pharmacist-accent"
                  />
                  <div className="min-w-0 flex-1">
                    <p className="text-xs font-semibold text-gray-700 truncate flex items-center gap-1.5">
                      {c.code}
                      {c.ddiWarning && c.ddiWarning.length > 0 && (
                        <span className="inline-flex items-center px-1.5 py-0.5 rounded text-[10px] font-bold bg-red-50 text-red-600 border border-red-200" title="包内存在高危临床冲突，推送前请复核">
                          ⚠ {c.ddiWarning.join('·')}
                        </span>
                      )}
                    </p>
                    <p className="text-xs text-gray-400 tabular-nums">¥{c.price}</p>
                  </div>
                </label>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
