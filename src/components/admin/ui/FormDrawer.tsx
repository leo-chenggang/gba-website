'use client'

import { useEffect, useState, type ReactNode } from 'react'

export interface FormDrawerProps {
  /** 是否開啟抽屜 */
  open: boolean
  /** 關閉抽屜（已通過 dirty guard 後才呼叫） */
  onClose: () => void
  /** 抽屜標題 */
  title: string
  /** 抽屜內容 */
  children: ReactNode
  /** 表單是否有未儲存的變更；為 true 時，關閉前會先攔截確認 */
  dirty?: boolean
  /** 抽屜最大寬度（Tailwind class），例如 'max-w-lg' */
  width?: string
}

const ANIMATION_MS = 200

/**
 * 右側滑出的編輯抽屜。支援 dirty guard：當 dirty 為 true 時，
 * 使用者嘗試關閉（點遮罩／Esc／關閉鈕）會先彈出「捨棄未儲存的變更」確認。
 */
export function FormDrawer({
  open,
  onClose,
  title,
  children,
  dirty = false,
  width = 'max-w-lg',
}: FormDrawerProps) {
  const [mounted, setMounted] = useState(open)
  const [visible, setVisible] = useState(false)
  const [confirmLeave, setConfirmLeave] = useState(false)

  const doClose = () => {
    setConfirmLeave(false)
    onClose()
  }

  const requestClose = () => {
    if (dirty) {
      setConfirmLeave(true)
    } else {
      doClose()
    }
  }

  // 掛載／淡入淡出：關閉時先淡出，動畫結束後再卸載 DOM
  useEffect(() => {
    if (open) {
      setMounted(true)
      const raf = requestAnimationFrame(() => setVisible(true))
      return () => cancelAnimationFrame(raf)
    }
    setVisible(false)
    const timer = setTimeout(() => setMounted(false), ANIMATION_MS)
    return () => clearTimeout(timer)
  }, [open])

  // 關閉後重置攔截確認狀態
  useEffect(() => {
    if (!open) setConfirmLeave(false)
  }, [open])

  // 鎖定背景捲動
  useEffect(() => {
    if (!mounted) return
    const prev = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => {
      document.body.style.overflow = prev
    }
  }, [mounted])

  // Esc 關閉（有攔截確認時，先關閉確認面板）
  useEffect(() => {
    if (!open) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault()
        if (confirmLeave) setConfirmLeave(false)
        else requestClose()
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, confirmLeave, dirty])

  if (!mounted) return null

  return (
    <div
      className="fixed inset-0 z-50"
      role="dialog"
      aria-modal="true"
      aria-label={title}
    >
      {/* 遮罩 */}
      <div
        className={`absolute inset-0 bg-black/40 transition-opacity duration-200 ${
          visible ? 'opacity-100' : 'opacity-0'
        }`}
        onClick={() => (confirmLeave ? setConfirmLeave(false) : requestClose())}
      />

      {/* 抽屜面板 */}
      <div
        className={`absolute inset-y-0 right-0 flex w-full ${width} flex-col bg-white shadow-2xl transition-transform duration-200 ${
          visible ? 'translate-x-0' : 'translate-x-full'
        }`}
      >
        {/* 標題列 */}
        <div className="flex shrink-0 items-center justify-between border-b border-gray-100 px-5 py-4">
          <h2 className="text-base font-semibold text-brand-navy">{title}</h2>
          <button
            type="button"
            onClick={requestClose}
            aria-label="關閉"
            className="flex h-8 w-8 items-center justify-center rounded-lg text-gray-400 transition-colors hover:bg-gray-100 hover:text-gray-600"
          >
            <svg
              className="h-4 w-4"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M6 18L18 6M6 6l12 12"
              />
            </svg>
          </button>
        </div>

        {/* 內容區 */}
        <div className="flex-1 overflow-y-auto px-5 py-4">{children}</div>

        {/* 未儲存確認面板 */}
        {confirmLeave && (
          <div className="absolute inset-0 z-10 flex items-center justify-center bg-black/30 px-6">
            <div className="w-full max-w-xs rounded-xl bg-white p-5 shadow-xl">
              <h3 className="text-sm font-semibold text-gray-800">
                捨棄未儲存的變更？
              </h3>
              <p className="mt-1.5 text-xs leading-relaxed text-gray-500">
                此操作無法復原，確定要離開嗎？
              </p>
              <div className="mt-4 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setConfirmLeave(false)}
                  className="rounded-lg border border-gray-200 px-3 py-1.5 text-xs font-medium text-gray-600 transition-colors hover:bg-gray-50"
                >
                  繼續編輯
                </button>
                <button
                  type="button"
                  onClick={doClose}
                  className="rounded-lg bg-red-500 px-3 py-1.5 text-xs font-medium text-white transition-colors hover:bg-red-600"
                >
                  捨棄並離開
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
