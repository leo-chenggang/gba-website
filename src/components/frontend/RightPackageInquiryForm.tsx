'use client'

import { useState } from 'react'
import { Send, CheckCircle2 } from 'lucide-react'
import ReferralFields from './ReferralFields'

// 權益包服務意向登記表單（C 端患者登記意向溯源，機構代碼必填）
// 對齊功能設計 md《權益包服務意向登記表》：四組字段（聯繫/意向/健康/授權）+ 機構代碼
// 非問診提示：健康問題僅用於安排專員溝通，不構成問診

const SERVICE_OPTIONS = ['糖代謝共治', '心腦血管共治', '痛風尿酸共治', '女性健康關愛', '樂齡關愛', '兒童成長關愛', '暫不確定，想先了解']
const PERIOD_OPTIONS = ['3 個月', '6 個月', '12 個月', '待溝通']

const inputCls = 'w-full px-4 py-3 rounded-xl border border-[#E5D8D2] bg-white text-[#201A18] text-sm placeholder:text-[#A89B94] focus:outline-none focus:ring-2 focus:ring-[var(--brand-navy)]/40 focus:border-[var(--brand-navy)] transition'
const labelCls = 'block text-sm font-medium text-[#5C4A44] mb-1.5'

export default function RightPackageInquiryForm() {
  const [form, setForm] = useState({
    name: '', phone: '', city: '',
    serviceInterest: '', period: '', familyHelp: '',
    healthConcern: '', hasRecords: '',
    consentPrivacy: false, consentContact: false, consentAck: false,
    referralOrg: '', referralName: '', website: '',
  })
  const [submitting, setSubmitting] = useState(false)
  const [done, setDone] = useState(false)
  const [error, setError] = useState('')
  const [referralError, setReferralError] = useState('')

  const set = (k: string, v: string | boolean) => setForm((f) => ({ ...f, [k]: v }))

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')
    setReferralError('')
    if (!form.name.trim()) { setError('請填寫您的姓名'); return }
    if (!form.referralOrg.trim()) { setReferralError('請填寫機構代碼'); return }
    if (!form.consentPrivacy || !form.consentContact || !form.consentAck) { setError('請勾選全部授權確認項'); return }
    setSubmitting(true)
    try {
      const res = await fetch('/api/rights/inquiries', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      })
      if (!res.ok) {
        const d = await res.json().catch(() => ({}))
        if (d.error && d.error.includes('機構代碼')) setReferralError(d.error)
        else setError(d.error || '提交失敗，請稍後再試')
      } else {
        setDone(true)
      }
    } catch {
      setError('網絡錯誤，請稍後重試')
    } finally {
      setSubmitting(false)
    }
  }

  if (done) {
    return (
      <div className="text-center py-10">
        <CheckCircle2 className="w-12 h-12 text-[var(--brand-navy)] mx-auto mb-4" />
        <h3 className="text-2xl font-bold text-[var(--brand-navy)] mb-2">意向已收到</h3>
        <p className="text-sm text-[#5C4A44]">已收到您的意向，我們將在 1 個工作日內與您聯繫。</p>
      </div>
    )
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {/* 蜜罐：對真實用戶隱藏，機器人會自動填寫 → 服務端靜默拒絕 */}
      <input type="text" name="website" value={form.website} onChange={(e) => set('website', e.target.value)} className="hidden" tabIndex={-1} autoComplete="off" aria-hidden="true" />

      {/* A. 聯繫方式 */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
        <div>
          <label className={labelCls}>姓名 <span className="text-[var(--brand-gold)]">*</span></label>
          <input className={inputCls} value={form.name} onChange={(e) => set('name', e.target.value)} maxLength={50} placeholder="您的姓名" />
        </div>
        <div>
          <label className={labelCls}>手機號 <span className="text-[var(--brand-gold)]">*</span></label>
          <input className={inputCls} value={form.phone} onChange={(e) => set('phone', e.target.value)} maxLength={30} placeholder="+86 / +852" />
        </div>
        <div>
          <label className={labelCls}>所在城市</label>
          <input className={inputCls} value={form.city} onChange={(e) => set('city', e.target.value)} maxLength={50} placeholder="例如：廣州 / 深圳" />
        </div>
      </div>

      {/* B. 意向信息 */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
        <div>
          <label className={labelCls}>感興趣的服務方向</label>
          <select className={inputCls} value={form.serviceInterest} onChange={(e) => set('serviceInterest', e.target.value)}>
            <option value="">請選擇</option>
            {SERVICE_OPTIONS.map((s) => <option key={s} value={s}>{s}</option>)}
          </select>
        </div>
        <div>
          <label className={labelCls}>傾向了解的服務週期</label>
          <select className={inputCls} value={form.period} onChange={(e) => set('period', e.target.value)}>
            <option value="">請選擇</option>
            {PERIOD_OPTIONS.map((s) => <option key={s} value={s}>{s}</option>)}
          </select>
        </div>
        <div>
          <label className={labelCls}>是否需家人代為諮詢</label>
          <select className={inputCls} value={form.familyHelp} onChange={(e) => set('familyHelp', e.target.value)}>
            <option value="">請選擇</option>
            <option value="是">是</option>
            <option value="否">否</option>
          </select>
        </div>
      </div>

      {/* 機構代碼（轉介溯源，必填） */}
      <ReferralFields code={form.referralOrg} name={form.referralName} onCode={(v) => { set('referralOrg', v); setReferralError('') }} onName={(v) => set('referralName', v)} labelCls={labelCls} inputCls={inputCls} error={referralError} />

      {/* C. 健康狀況（選填，非問診） */}
      <div className="space-y-4 bg-gray-50 rounded-xl p-5">
        <p className="text-xs text-gray-500 leading-relaxed">
          此項僅用於安排專員與您溝通，不構成問診，請勿填寫急性症狀或緊急求助內容；如遇急危重症請立即撥打 120 或就近就醫。
        </p>
        <div>
          <label className={labelCls}>關注的健康問題（選填）</label>
          <textarea className={`${inputCls} resize-none`} rows={2} value={form.healthConcern} onChange={(e) => set('healthConcern', e.target.value)} maxLength={200} placeholder="例如：長期血糖偏高、用藥調整（≤200 字）" />
        </div>
        <div>
          <label className={labelCls}>是否已有既往病歷或診斷資料</label>
          <select className={inputCls} value={form.hasRecords} onChange={(e) => set('hasRecords', e.target.value)}>
            <option value="">請選擇</option>
            <option value="有">有</option>
            <option value="無">無</option>
          </select>
        </div>
      </div>

      {/* D. 授權確認（逐項勾選，禁止默認勾選） */}
      <div className="space-y-3">
        <label className="flex items-start gap-3 cursor-pointer">
          <input type="checkbox" checked={form.consentPrivacy} onChange={(e) => set('consentPrivacy', e.target.checked)} className="mt-0.5 w-4 h-4 accent-[var(--brand-navy)]" />
          <span className="text-sm text-gray-600">我已閱讀並同意<a href="/compliance/privacy-policy" className="text-[var(--brand-navy)] underline">《隱私政策》</a></span>
        </label>
        <label className="flex items-start gap-3 cursor-pointer">
          <input type="checkbox" checked={form.consentContact} onChange={(e) => set('consentContact', e.target.checked)} className="mt-0.5 w-4 h-4 accent-[var(--brand-navy)]" />
          <span className="text-sm text-gray-600">我同意港壹醫及服務專員就本次登記事項與我聯繫</span>
        </label>
        <label className="flex items-start gap-3 cursor-pointer">
          <input type="checkbox" checked={form.consentAck} onChange={(e) => set('consentAck', e.target.checked)} className="mt-0.5 w-4 h-4 accent-[var(--brand-navy)]" />
          <span className="text-sm text-gray-600">我知悉本登記僅為服務意向，不構成診療、處方或購藥行為，具體服務以正式簽署的服務協議為準</span>
        </label>
      </div>

      {error && <p className="text-sm text-[#B0444A]">{error}</p>}

      <button type="submit" disabled={submitting}
        className="inline-flex items-center justify-center gap-2 px-8 py-3.5 rounded-full bg-[var(--brand-navy)] text-white text-sm font-semibold hover:bg-brand-navy-soft transition-colors disabled:opacity-60 shadow-lg shadow-[var(--brand-navy)]/25">
        {submitting ? '提交中...' : '提交意向登記'} <Send className="w-4 h-4" />
      </button>

      <p className="text-xs text-[#A89B94] leading-relaxed">
        本頁為服務介紹與信息登記，不提供診療、開方、售藥及支付功能；具體服務內容、價格與期限以正式簽署的服務協議為準。
      </p>
    </form>
  )
}
