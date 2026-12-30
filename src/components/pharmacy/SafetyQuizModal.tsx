'use client'

import { useState } from 'react'
import { useAiChat } from '@/context/AiChatContext'
import { ShieldAlert, CheckCircle2, Clock, X } from 'lucide-react'

// ════════════════════════════════════════════════════════════════
// LC-ONE V4.0 5 项前置安全问卷弹窗（src/components/pharmacy/SafetyQuizModal.tsx）
// 风险评分三色结果卡 + 一键生成 L2 工单（0秒基础参考 + 10分钟药剂师签发）
// ════════════════════════════════════════════════════════════════

const QUESTIONS = [
  { id: 'Q1', label: '育龄女性妊娠 / 备孕确认', options: ['未妊娠且无备孕', '备孕中或已妊娠', '不适用（男性或非育龄）'], danger: 1 },
  { id: 'Q2', label: '近期肾功能（eGFR）情况', options: ['≥ 60 正常', '30–59 轻中度下降', '< 30 重度下降', '不清楚 / 近半年未查'], danger: [2], warn: [1, 3] },
  { id: 'Q3', label: '是否同时服用奥美拉唑 / 埃索美拉唑等胃药', options: ['否', '是（正在服用）', '不确定'], warn: 1 },
  { id: 'Q4', label: '是否有明确心血管病史或正在房颤 / 心衰治疗', options: ['否', '是（如心梗 / 卒中 / 房颤 / 未控高血压）', '不确定'], warn: 1 },
  { id: 'Q5', label: '是否合并抗凝 / 抗血小板药或近期计划手术', options: ['否', '是（如阿司匹林 / 氯吡格雷 / 利伐沙班 / 术前2周内）', '不确定'], danger: 1 },
]

interface TicketResult {
  ticketNo: string
  triageLevel: string
  status: string
  slaMinutes: number
  immediateGuidance: string
}

export default function SafetyQuizModal() {
  const { quiz, closeQuiz } = useAiChat()
  const [answers, setAnswers] = useState<Record<string, number>>({})
  const [submitting, setSubmitting] = useState(false)
  const [ticket, setTicket] = useState<TicketResult | null>(null)
  const [error, setError] = useState('')

  if (!quiz.open) return null

  const allAnswered = QUESTIONS.every((q) => answers[q.id] !== undefined)

  const computeRisk = (): 'L1' | 'L2' | 'L3' => {
    let level: 'L1' | 'L2' | 'L3' = 'L1'
    QUESTIONS.forEach((q) => {
      const v = answers[q.id]
      if (v === undefined) return
      const danger = Array.isArray(q.danger) ? q.danger.includes(v) : q.danger === v
      const warn = Array.isArray(q.warn) ? q.warn.includes(v) : q.warn === v
      if (danger) level = 'L3'
      else if (warn && level !== 'L3') level = 'L2'
    })
    return level
  }

  const risk = computeRisk()

  const submit = async () => {
    setSubmitting(true)
    setError('')
    try {
      const res = await fetch('/api/tickets', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          mode: 'patient',
          drugFamilyId: quiz.drugFamilyId,
          skuId: quiz.skuId,
          safetyQuizJson: JSON.stringify(answers),
          messagesJson: JSON.stringify([{ role: 'patient', content: '完成 5 项安全自检' }]),
        }),
      })
      const data = await res.json()
      if (res.ok) setTicket(data)
      else setError(data.error || '提交失败，请重试')
    } catch {
      setError('网络异常，请重试')
    } finally {
      setSubmitting(false)
    }
  }

  const riskStyle =
    risk === 'L3' ? 'bg-red-50 border-red-200 text-red-700' : risk === 'L2' ? 'bg-amber-50 border-amber-200 text-amber-700' : 'bg-emerald-50 border-emerald-200 text-emerald-700'

  return (
    <div className="fixed inset-0 z-[70] flex items-center justify-center p-4" role="dialog" aria-modal="true">
      <div className="absolute inset-0 bg-black/40 backdrop-blur-sm" onClick={closeQuiz} />
      <div className="relative bg-white rounded-2xl shadow-xl max-w-lg w-full max-h-[90vh] overflow-y-auto p-6">
        <button onClick={closeQuiz} className="absolute top-4 right-4 text-gray-400 hover:text-gray-600">
          <X className="w-5 h-5" />
        </button>

        {!ticket ? (
          <>
            <div className="flex items-center gap-3 mb-5">
              <div className="w-10 h-10 rounded-full bg-[var(--brand-navy)]/10 flex items-center justify-center">
                <ShieldAlert className="w-5 h-5 text-[var(--brand-navy)]" />
              </div>
              <div>
                <h2 className="text-lg font-bold text-[#0F172A]">5 项前置安全自检</h2>
                <p className="text-xs text-gray-500">帮助香港药剂师更准确地评估您的用药安全</p>
              </div>
            </div>

            <div className="space-y-4">
              {QUESTIONS.map((q, qi) => (
                <div key={q.id} className="border border-gray-100 rounded-xl p-4">
                  <p className="text-sm font-semibold text-[#0F172A] mb-2">
                    {qi + 1}. {q.label}
                  </p>
                  <div className="space-y-1.5">
                    {q.options.map((opt, oi) => (
                      <label key={oi} className={`flex items-center gap-2.5 p-2.5 rounded-lg border cursor-pointer transition-colors ${answers[q.id] === oi ? 'border-[var(--brand-navy)] bg-[var(--brand-navy)]/5' : 'border-gray-100 hover:bg-gray-50'}`}>
                        <input
                          type="radio"
                          name={q.id}
                          checked={answers[q.id] === oi}
                          onChange={() => setAnswers((a) => ({ ...a, [q.id]: oi }))}
                          className="accent-[var(--brand-navy)]"
                        />
                        <span className="text-sm text-gray-700">{opt}</span>
                      </label>
                    ))}
                  </div>
                </div>
              ))}
            </div>

            {allAnswered && (
              <div className={`mt-4 rounded-xl border p-3 text-sm font-semibold ${riskStyle}`}>
                风险评估：{risk === 'L3' ? '高风险（需转医生/药剂师复核）' : risk === 'L2' ? '中风险（建议药剂师审方）' : '低风险'}
              </div>
            )}

            {error && <p className="text-sm text-red-600 mt-3">{error}</p>}

            <button
              onClick={submit}
              disabled={!allAnswered || submitting}
              className="mt-4 w-full py-2.5 bg-[var(--brand-navy)] text-white font-semibold rounded-xl hover:opacity-90 transition-opacity disabled:opacity-50"
            >
              {submitting ? '提交中…' : '提交并获取药剂师审核'}
            </button>
          </>
        ) : (
          <div className="text-center py-6">
            <CheckCircle2 className="w-12 h-12 text-emerald-500 mx-auto mb-4" />
            <h2 className="text-lg font-bold text-[#0F172A] mb-2">已同步至香港注册药剂师工作台</h2>
            <p className="text-sm text-gray-600 mb-4">
              工单号 <span className="font-mono">{ticket.ticketNo}</span>
            </p>
            <div className="bg-gray-50 rounded-xl p-4 text-left mb-4">
              <p className="text-xs font-semibold text-gray-500 mb-2">0 秒基础参考</p>
              <p className="text-sm text-gray-700">{ticket.immediateGuidance}</p>
            </div>
            <div className="flex items-center justify-center gap-2 text-sm text-amber-600">
              <Clock className="w-4 h-4" />
              预计 {ticket.slaMinutes} 分钟内出具人工审核意见
            </div>
            <button onClick={closeQuiz} className="mt-5 px-6 py-2.5 bg-[var(--brand-navy)] text-white font-semibold rounded-xl">
              我知道了
            </button>
          </div>
        )}
      </div>
    </div>
  )
}
