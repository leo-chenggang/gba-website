'use client'

import { useState } from 'react'
import { Send, CheckCircle2 } from 'lucide-react'
import ReferralFields from './ReferralFields'

// 合作方採購詢價表單（B2B 閉環前端：內地合作方選購醫美產品/保健品/權益包 → POST → 落庫 → 後台報價）
// 生產級防護：蜜罐防 bot + 前端 maxLength（服務端另有兜底校驗 + 限流）

interface Product { id: number; name: string; nickname: string | null }
interface Supplement { id: number; name: string; madeIn: string | null }
interface Package { id: number; title: string; type: string }

const inputCls = 'w-full px-4 py-3 rounded-xl border border-[#E5D8D2] bg-white text-[#201A18] text-sm placeholder:text-[#A89B94] focus:outline-none focus:ring-2 focus:ring-aesthetics-rose/40 focus:border-aesthetics-rose transition'
const labelCls = 'block text-sm font-medium text-[#5C4A44] mb-1.5'

export default function PartnerProcurementForm({ products, supplements, packages }: {
  products: Product[]
  supplements: Supplement[]
  packages: Package[]
}) {
  const [form, setForm] = useState({ companyName: '', contactName: '', phone: '', email: '', wechat: '', quantity: '', message: '', referralOrg: '', referralName: '', website: '' })
  const [selected, setSelected] = useState<Record<string, string>>({}) // key → 顯示標籤
  const [submitting, setSubmitting] = useState(false)
  const [done, setDone] = useState(false)
  const [error, setError] = useState('')
  const [referralError, setReferralError] = useState('')

  const set = (k: string, v: string) => setForm((f) => ({ ...f, [k]: v }))

  // 勾選/取消採購項目（key 唯一，value 為顯示標籤）
  const toggleItem = (key: string, label: string) => {
    setSelected((prev) => {
      const next = { ...prev }
      if (next[key]) delete next[key]
      else next[key] = label
      return next
    })
  }

  const checkboxCls = (checked: boolean) =>
    `inline-flex items-center gap-2 px-3 py-2 rounded-lg border text-sm cursor-pointer transition-colors ${checked ? 'border-aesthetics-rose bg-aesthetics-rose/10 text-aesthetics-rose' : 'border-[#E5D8D2] text-[#5C4A44] hover:border-aesthetics-rose/40'}`

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')
    setReferralError('')
    if (!form.companyName.trim()) { setError('請填寫公司名稱'); return }
    if (!form.contactName.trim()) { setError('請填寫聯絡人'); return }
    if (!form.referralOrg.trim()) { setReferralError('請填寫機構代碼'); return }
    const items = Object.values(selected)
    if (items.length === 0) { setError('請至少選擇一項採購項目'); return }
    setSubmitting(true)
    try {
      // 依選擇自動歸類：含權益包 + 產品/保健品 → mixed；只含權益包 → package；否則 product
      const hasPackage = Object.keys(selected).some((k) => k.startsWith('pk-'))
      const hasProduct = Object.keys(selected).some((k) => k.startsWith('p-') || k.startsWith('s-'))
      const category = hasPackage && hasProduct ? 'mixed' : hasPackage ? 'package' : 'product'
      const res = await fetch('/api/procurement', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...form, category, items: items.join('、') }),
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
        <CheckCircle2 className="w-12 h-12 text-aesthetics-rose mx-auto mb-4" />
        <h3 className="text-2xl font-bold text-[#201A18] mb-2" style={{ fontFamily: "'Noto Serif SC','Songti SC',serif" }}>詢價已收到</h3>
        <p className="text-sm text-[#5C4A44]">感謝您的採購意向，我們的商務團隊會盡快與您聯絡並提供報價。</p>
      </div>
    )
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {/* 蜜罐 */}
      <input type="text" name="website" value={form.website} onChange={(e) => set('website', e.target.value)} className="hidden" tabIndex={-1} autoComplete="off" aria-hidden="true" />

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
        <div>
          <label className={labelCls}>公司名稱 <span className="text-aesthetics-rose">*</span></label>
          <input className={inputCls} value={form.companyName} onChange={(e) => set('companyName', e.target.value)} maxLength={100} placeholder="您的機構/公司" />
        </div>
        <div>
          <label className={labelCls}>聯絡人 <span className="text-aesthetics-rose">*</span></label>
          <input className={inputCls} value={form.contactName} onChange={(e) => set('contactName', e.target.value)} maxLength={50} placeholder="姓名" />
        </div>
      </div>

      <ReferralFields code={form.referralOrg} name={form.referralName} onCode={(v) => { set('referralOrg', v); setReferralError('') }} onName={(v) => set('referralName', v)} labelCls={labelCls} inputCls={inputCls} error={referralError} />

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
        <div>
          <label className={labelCls}>電話</label>
          <input className={inputCls} value={form.phone} onChange={(e) => set('phone', e.target.value)} maxLength={30} placeholder="+86 / +852" />
        </div>
        <div>
          <label className={labelCls}>郵箱</label>
          <input className={inputCls} value={form.email} onChange={(e) => set('email', e.target.value)} maxLength={100} placeholder="you@company.com" />
        </div>
        <div>
          <label className={labelCls}>微信</label>
          <input className={inputCls} value={form.wechat} onChange={(e) => set('wechat', e.target.value)} maxLength={50} placeholder="微信號（選填）" />
        </div>
      </div>

      {/* 採購項目多選 */}
      <div className="space-y-4">
        <div>
          <label className={labelCls}>醫美產品</label>
          <div className="flex flex-wrap gap-2">
            {products.map((p) => (
              <button type="button" key={`p-${p.id}`} onClick={() => toggleItem(`p-${p.id}`, `${p.name}${p.nickname ? ' ' + p.nickname : ''}`)} className={checkboxCls(!!selected[`p-${p.id}`])}>
                {p.name}{p.nickname ? <span className="text-xs opacity-70">{p.nickname}</span> : null}
              </button>
            ))}
          </div>
        </div>
        <div>
          <label className={labelCls}>保健品</label>
          <div className="flex flex-wrap gap-2">
            {supplements.map((s) => (
              <button type="button" key={`s-${s.id}`} onClick={() => toggleItem(`s-${s.id}`, s.name)} className={checkboxCls(!!selected[`s-${s.id}`])}>
                {s.name}
              </button>
            ))}
          </div>
        </div>
        <div>
          <label className={labelCls}>慢病共治權益包</label>
          <div className="flex flex-wrap gap-2">
            {packages.map((pk) => (
              <button type="button" key={`pk-${pk.id}`} onClick={() => toggleItem(`pk-${pk.id}`, pk.title)} className={checkboxCls(!!selected[`pk-${pk.id}`])}>
                {pk.title}
              </button>
            ))}
          </div>
        </div>
      </div>

      <div>
        <label className={labelCls}>數量 / 規模說明</label>
        <input className={inputCls} value={form.quantity} onChange={(e) => set('quantity', e.target.value)} maxLength={100} placeholder="例如：月採購 500 支 / 首批 100 套" />
      </div>

      <div>
        <label className={labelCls}>備註</label>
        <textarea className={`${inputCls} resize-none`} rows={2} value={form.message} onChange={(e) => set('message', e.target.value)} maxLength={500} placeholder="其他合作事項（選填）" />
      </div>

      {error && <p className="text-sm text-[#B0444A]">{error}</p>}

      <button type="submit" disabled={submitting}
        className="inline-flex items-center justify-center gap-2 px-8 py-3.5 rounded-full bg-aesthetics-rose text-white text-sm font-semibold hover:bg-[#8E4A59] transition-colors disabled:opacity-60 shadow-lg shadow-aesthetics-rose/25">
        {submitting ? '提交中...' : '提交採購詢價'} <Send className="w-4 h-4" />
      </button>

      <p className="text-xs text-[#A89B94] leading-relaxed">
        提交即表示您同意我們按<a href="/compliance/privacy-policy" className="text-aesthetics-rose underline">私隱政策</a>處理您的聯絡資料；報價與交易細節將由商務團隊線下與您確認。
      </p>
    </form>
  )
}
