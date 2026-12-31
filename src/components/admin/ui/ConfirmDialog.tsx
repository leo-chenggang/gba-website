'use client'

import { useEffect, useState, type ReactNode } from 'react'

export type ConfirmDialogVariant = 'default' | 'danger'

export interface ConfirmDialogProps {
  /** 是否開啟 */
  open: boolean
  /** 取消／關閉 */
  onClose: () => void
  /** 確認提交 */
  onConfirm: () => void
  /** 標題 */
  title: string
  /** 說明內容（字串或任意節點） */
  message: ReactNode
  /** 樣式變體；'danger' 為紅色確認鈕 */
  variant?: ConfirmDialogVariant
  /** 確認鈕文字；未提供時依 variant 給預設值 */
  confirmText?: string
  /** 高危操作：需輸入指定確認詞（如「刪除」）才能提交 */
  requireConfirmText?: string
}

/**
 * 取代 window.confirm 的確認對話框。
 * 支援 danger 紅色確認鈕，以及 requireConfirmText 輸入確認詞防誤觸。
 */
export function ConfirmDialog({
  open,
  onClose,
  onConfirm,
  title,
  message,
  variant = 'default',
  confirmText,
  requireConfirmText,
}: ConfirmDialogProps) {
  const [input, setInput] = useState('')

  // 每次開啟重置輸入
  useEffect(() => {
    if (open) setInput('')
  }, [open])

  // Esc 關閉
  useEffect(() => {
    if (!open) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault()
        onClose()
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [open, onClose])

  if (!open) return null

  const danger = variant === 'danger'
  const canConfirm = !requireConfirmText || input.trim() === requireConfirmText
  const confirmLabel = confirmText ?? (danger ? '確認刪除' : '確認')

  const confirmBtnClass = danger
    ? 'bg-red-500 hover:bg-red-600 focus:ring-red-500/30'
    : 'bg-brand-navy hover:bg-clinical-navy focus:ring-brand-navy/30'

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center px-4"
      role="dialog"
      aria-modal="true"
      aria-label={title}
    >
      {/* 遮罩 */}
      <div className="absolute inset-0 bg-black/40" onClick={onClose} />

      {/* 對話框 */}
      <div className="relative w-full max-w-sm rounded-xl bg-white p-6 shadow-2xl">
        <div className="flex items-start gap-3">
          {danger && (
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-red-50 text-red-500">
              <svg
                className="h-5 w-5"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M12 9v3.75m-9.303 3.376c-.866 1.5.217 3.374 1.948 3.374h14.71c1.73 0 2.813-1.874 1.948-3.374L13.949 3.378c-.866-1.5-3.032-1.5-3.898 0L2.697 16.126zM12 15.75h.007v.008H12v-.008z"
                />
              </svg>
            </div>
          )}
          <div className="min-w-0 flex-1">
            <h3 className="text-base font-semibold text-gray-800">{title}</h3>
            <div className="mt-1.5 text-sm leading-relaxed text-gray-500">
              {message}
            </div>
          </div>
        </div>

        {requireConfirmText && (
          <div className="mt-4">
            <label className="mb-1 block text-xs font-medium text-gray-600">
              請輸入「{requireConfirmText}」以確認
            </label>
            <input
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder={requireConfirmText}
              autoFocus
              className="w-full rounded-lg border border-gray-200 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-brand-navy/30"
            />
          </div>
        )}

        <div className="mt-5 flex justify-end gap-2">
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg border border-gray-200 px-4 py-2 text-sm font-medium text-gray-600 transition-colors hover:bg-gray-50"
          >
            取消
          </button>
          <button
            type="button"
            onClick={onConfirm}
            disabled={!canConfirm}
            className={`rounded-lg px-4 py-2 text-sm font-medium text-white transition-colors focus:outline-none focus:ring-2 disabled:cursor-not-allowed disabled:opacity-40 ${confirmBtnClass}`}
          >
            {confirmLabel}
          </button>
        </div>
      </div>
    </div>
  )
}
