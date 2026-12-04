'use client'

import { useEffect, useState } from 'react'

// 推薦機構/推薦人 字段（B2B2C 轉介溯源，預約諮詢 + 合作方採購共用）
// 逆向方法論（世界頂級醫美診所轉介設計）：下拉固定選項非自由文本；轉介時追問「誰推薦」
// 「無」= 自行到訪/直接聯繫（不屬轉介，推薦人留空）

export const REFERRAL_NONE = '無'

export default function ReferralFields({ org, name, onOrg, onName, labelCls, inputCls }: {
  org: string
  name: string
  onOrg: (v: string) => void
  onName: (v: string) => void
  labelCls: string
  inputCls: string
}) {
  const [partners, setPartners] = useState<string[]>([])

  // 讀取推薦機構名單（後台可維護），填充下拉選項
  useEffect(() => {
    fetch('/api/referral-partners')
      .then((r) => r.json())
      .then((d) => setPartners((Array.isArray(d) ? d : []).map((p: { name: string }) => p.name)))
      .catch(() => {})
  }, [])

  const showName = org !== '' && org !== REFERRAL_NONE

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
      <div>
        <label className={labelCls}>推薦機構 <span className="text-[#A65A6A]">*</span></label>
        <select className={inputCls} value={org} onChange={(e) => onOrg(e.target.value)}>
          <option value="">請選擇推薦機構</option>
          <option value={REFERRAL_NONE}>無（自行到訪 / 直接聯繫）</option>
          {partners.map((p) => <option key={p} value={p}>{p}</option>)}
          <option value="其他">其他</option>
        </select>
      </div>
      {showName && (
        <div>
          <label className={labelCls}>推薦人姓名 <span className="text-[#A65A6A]">*</span></label>
          <input className={inputCls} value={name} onChange={(e) => onName(e.target.value)} maxLength={50} placeholder="為您轉介的機構聯絡人" />
        </div>
      )}
    </div>
  )
}
