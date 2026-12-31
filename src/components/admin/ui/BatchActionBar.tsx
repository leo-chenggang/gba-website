'use client'

export type BatchAction = 'publish' | 'unpublish' | 'trash' | 'restore'

export interface BatchActionBarProps {
  /** 已選取的項目數；為 0 時不渲染 */
  selectedCount: number
  /** 觸發批量操作時回呼，帶入具體動作 */
  onBatchAction: (action: BatchAction) => void
}

interface ActionItem {
  action: BatchAction
  label: string
  className: string
}

const ACTIONS: ActionItem[] = [
  { action: 'publish', label: '批量上架', className: 'bg-brand-navy text-white hover:bg-clinical-navy' },
  { action: 'unpublish', label: '批量下架', className: 'bg-brand-gold text-brand-navy hover:brightness-95' },
  { action: 'trash', label: '移入回收站', className: 'bg-red-500 text-white hover:bg-red-600' },
  { action: 'restore', label: '恢復', className: 'border border-white/30 bg-white/10 text-white hover:bg-white/20' },
]

/**
 * 多選後的底部浮動批量操作欄。
 * selectedCount 為 0 時自動隱藏；提供上架／下架／移入回收站／恢復四種動作。
 */
export function BatchActionBar({ selectedCount, onBatchAction }: BatchActionBarProps) {
  if (selectedCount <= 0) return null

  return (
    <div className="fixed bottom-6 left-1/2 z-40 flex -translate-x-1/2 flex-wrap items-center justify-center gap-2 rounded-full bg-brand-navy py-2.5 pl-5 pr-3 shadow-2xl">
      <span className="text-sm font-medium text-white">
        已選{' '}
        <span className="font-semibold text-brand-gold">{selectedCount}</span>{' '}
        項
      </span>
      <span className="mx-1 hidden h-5 w-px bg-white/20 sm:block" />
      {ACTIONS.map((item) => (
        <button
          key={item.action}
          type="button"
          onClick={() => onBatchAction(item.action)}
          className={`rounded-full px-3.5 py-1.5 text-xs font-medium transition-colors ${item.className}`}
        >
          {item.label}
        </button>
      ))}
    </div>
  )
}
