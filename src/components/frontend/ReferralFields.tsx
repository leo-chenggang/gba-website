'use client'

// 機構代碼 字段（B2B2C 轉介溯源，預約諮詢 + 合作方採購 + 權益包意向登記共用）
// 逆向方法論（世界頂級轉介/邀請碼設計）：前台不顯示下拉（保護合作方名單隱私），
// 用戶手動填寫機構代碼（後台維護），提交時後端校驗代碼有效性 → 準確溯源歸因
// 內聯校驗（Inline Validation）：機構代碼錯誤時紅框 + 字段下方紅色提示（禁用瀏覽器原生 required 氣泡）

export default function ReferralFields({ code, name, onCode, onName, labelCls, inputCls, error }: {
  code: string
  name: string
  onCode: (v: string) => void
  onName: (v: string) => void
  labelCls: string
  inputCls: string
  error?: string
}) {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
      <div>
        <label className={labelCls}>機構代碼 <span className="text-aesthetics-rose">*</span></label>
        <input
          className={`${inputCls} font-mono ${error ? 'border-[#B0444A] ring-2 ring-[#B0444A]/30' : ''}`}
          value={code}
          onChange={(e) => onCode(e.target.value)}
          maxLength={30}
          placeholder="請填寫機構代碼（由合作機構提供）"
        />
        {error && <p className="text-xs text-[#B0444A] mt-1.5">{error}</p>}
      </div>
      <div>
        <label className={labelCls}>推薦人姓名</label>
        <input className={inputCls} value={name} onChange={(e) => onName(e.target.value)} maxLength={50} placeholder="為您轉介的機構聯絡人（選填）" />
      </div>
    </div>
  )
}
