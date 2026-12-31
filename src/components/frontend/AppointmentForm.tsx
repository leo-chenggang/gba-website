'use client'

import { useState } from 'react'
import { Send, CheckCircle2 } from 'lucide-react'
import ReferralFields from './ReferralFields'

// 醫美預約諮詢表單（閉環前端：提交 → POST → 落庫 → 後台可見）
// 生產級防護：蜜罐防 bot + 前端 maxLength（服務端另有兜底校驗 + 限流）
// 女性向暖色設計系統：莓果玫瑰主色 #A65A6A + 暖象牙底 #F7F2EC

const SERVICE_OPTIONS = ['醫學美容', '專業美容', '線下診症', '疫苗注射', '保健產品', '其他']

export default function AppointmentForm() {
  const [form, setForm] = useState({ name: '', phone: '', service: '', interest: '', message: '', referralOrg: '', referralName: '', website: '' })
  const [submitting, setSubmitting] = useState(false)
  const [done, setDone] = useState(false)
  const [error, setError] = useState('')
  const [referralError, setReferralError] = useState('')

  const set = (k: string, v: string) => setForm((f) => ({ ...f, [k]: v }))

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')
    setReferralError('')
    if (!form.name.trim()) { setError('請填寫您的稱呼'); return }
    if (!form.referralOrg.trim()) { setReferralError('請填寫機構代碼'); return }
    setSubmitting(true)
    try {
      const res = await fetch('/api/aesthetics/appointments', {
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

  const inputCls = 'w-full px-4 py-3 rounded-xl border border-[#E5D8D2] bg-white text-[#201A18] text-sm placeholder:text-[#A89B94] focus:outline-none focus:ring-2 focus:ring-aesthetics-rose/40 focus:border-aesthetics-rose transition'
  const labelCls = 'block text-sm font-medium text-[#5C4A44] mb-1.5'

  if (done) {
    return (
      <div className="text-center py-10">
        <CheckCircle2 className="w-12 h-12 text-aesthetics-rose mx-auto mb-4" />
        <h3 className="text-2xl font-bold text-[#201A18] mb-2" style={{ fontFamily: "'Noto Serif SC','Songti SC',serif" }}>預約已收到</h3>
        <p className="text-sm text-[#5C4A44]">感謝您的查詢，我們會盡快與您聯絡。期待在信德中心與您相見。</p>
      </div>
    )
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      {/* 蜜罐：對真實用戶隱藏，機器人會自動填寫 → 服務端靜默拒絕 */}
      <input type="text" name="website" value={form.website} onChange={(e) => set('website', e.target.value)} className="hidden" tabIndex={-1} autoComplete="off" aria-hidden="true" />

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
        <div>
          <label className={labelCls}>稱呼 <span className="text-aesthetics-rose">*</span></label>
          <input className={inputCls} value={form.name} onChange={(e) => set('name', e.target.value)} maxLength={50} placeholder="您的姓名" />
        </div>
        <div>
          <label className={labelCls}>聯絡電話</label>
          <input className={inputCls} value={form.phone} onChange={(e) => set('phone', e.target.value)} maxLength={30} placeholder="+852 / +86" />
        </div>
      </div>

      <ReferralFields code={form.referralOrg} name={form.referralName} onCode={(v) => { set('referralOrg', v); setReferralError('') }} onName={(v) => set('referralName', v)} labelCls={labelCls} inputCls={inputCls} error={referralError} />

      <div>
        <label className={labelCls}>感興趣服務</label>
        <select className={inputCls} value={form.service} onChange={(e) => set('service', e.target.value)}>
          <option value="">請選擇</option>
          {SERVICE_OPTIONS.map((s) => <option key={s} value={s}>{s}</option>)}
        </select>
      </div>

      <div>
        <label className={labelCls}>諮詢意向</label>
        <input className={inputCls} value={form.interest} onChange={(e) => set('interest', e.target.value)} maxLength={100} placeholder="例如：HarmonyCa 美神針 / 素顏針 / 健康管理" />
      </div>

      <div>
        <label className={labelCls}>備註</label>
        <textarea className={`${inputCls} resize-none`} rows={3} value={form.message} onChange={(e) => set('message', e.target.value)} maxLength={500} placeholder="其他想了解的事項（選填）" />
      </div>

      {error && <p className="text-sm text-[#B0444A]">{error}</p>}

      <button
        type="submit"
        disabled={submitting}
        className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-8 py-3.5 rounded-full bg-aesthetics-rose text-white text-sm font-semibold hover:bg-[#8E4A59] transition-colors disabled:opacity-60 shadow-lg shadow-aesthetics-rose/25"
      >
        {submitting ? '提交中...' : '預約諮詢'} <Send className="w-4 h-4" />
      </button>

      <p className="text-xs text-[#A89B94] leading-relaxed">
        提交即表示您同意我們按<a href="/compliance/privacy-policy" className="text-aesthetics-rose underline">私隱政策</a>處理您的聯絡資料。
      </p>
    </form>
  )
}
