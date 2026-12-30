'use client'

import { useState, useEffect } from 'react'
import { X, ClipboardList } from 'lucide-react'
import RightPackageInquiryForm from './RightPackageInquiryForm'

// 懸浮權益包服務意向登記入口（右下角固定膠囊按鈕 + modal 內嵌表單）
// 逆向方法論（世界頂級懸浮 CTA）：右下角固定、點擊展開、不自動彈出（防打擾）、
// 可關閉（X / ESC / 遮罩）、鎖定 body 滾動、移動端響應式、可訪問性 aria

export default function FloatingInquiryButton() {
  const [open, setOpen] = useState(false)

  // ESC 關閉
  useEffect(() => {
    if (!open) return
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') setOpen(false) }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [open])

  // 打開時鎖定 body 滾動（防止背景滾動穿透）
  useEffect(() => {
    if (open) document.body.style.overflow = 'hidden'
    else document.body.style.overflow = ''
    return () => { document.body.style.overflow = '' }
  }, [open])

  return (
    <>
      {/* 懸浮按鈕 */}
      <button
        onClick={() => setOpen(true)}
        aria-label="登記權益包意向"
        className="fixed bottom-6 right-6 z-50 inline-flex items-center gap-2 px-5 py-3 rounded-full bg-[var(--brand-gold)] text-[var(--brand-navy)] font-semibold text-sm shadow-lg shadow-[var(--brand-gold)]/30 hover:bg-[#dbb55f] transition-all hover:scale-105 active:scale-95"
      >
        <ClipboardList className="w-5 h-5 shrink-0" />
        <span className="hidden sm:inline">登記權益包意向</span>
        <span className="sm:hidden">登記意向</span>
      </button>

      {/* Modal 浮窗 */}
      {open && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center p-4" role="dialog" aria-modal="true" aria-label="權益包服務意向登記">
          {/* 遮罩 */}
          <div className="absolute inset-0 bg-black/50 backdrop-blur-sm" onClick={() => setOpen(false)} />
          {/* 卡片 */}
          <div className="relative bg-white rounded-2xl shadow-xl w-full max-w-2xl max-h-[90vh] overflow-y-auto p-5 sm:p-8">
            <div className="flex items-center justify-between mb-5">
              <div>
                <h3 className="text-xl font-bold text-[var(--brand-navy)]">權益包服務意向登記</h3>
                <p className="text-xs text-gray-500 mt-1">留下意向，服務專員將在 1 個工作日內與您聯繫</p>
              </div>
              <button onClick={() => setOpen(false)} aria-label="關閉" className="p-2 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-lg transition-colors">
                <X className="w-5 h-5" />
              </button>
            </div>
            <RightPackageInquiryForm />
          </div>
        </div>
      )}
    </>
  )
}
