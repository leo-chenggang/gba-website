'use client'

export interface StatusBadgeProps {
  /** 狀態代碼（大小寫敏感） */
  status: string
}

interface BadgeConfig {
  label: string
  className: string
}

/**
 * 狀態徽章統一映射。
 * 發佈流程：DRAFT(灰) / IN_REVIEW(黃) / PUBLISHED(綠) / ARCHIVED(灰)
 * 核驗流程：VERIFIED(綠) / PENDING_REVIEW(黃) / FROZEN(紅)
 * 未命中任何映射時，以灰色直接顯示原始狀態值。
 */
const STATUS_MAP: Record<string, BadgeConfig> = {
  DRAFT: { label: '草稿', className: 'bg-gray-100 text-gray-600 border-gray-200' },
  IN_REVIEW: { label: '審核中', className: 'bg-amber-50 text-amber-700 border-amber-200' },
  PUBLISHED: { label: '已發佈', className: 'bg-emerald-50 text-emerald-700 border-emerald-200' },
  ARCHIVED: { label: '已歸檔', className: 'bg-gray-100 text-gray-600 border-gray-200' },
  VERIFIED: { label: '已核驗', className: 'bg-emerald-50 text-emerald-700 border-emerald-200' },
  PENDING_REVIEW: { label: '待複核', className: 'bg-amber-50 text-amber-700 border-amber-200' },
  FROZEN: { label: '已凍結', className: 'bg-red-50 text-red-600 border-red-200' },
}

export function StatusBadge({ status }: StatusBadgeProps) {
  const config = STATUS_MAP[status] ?? {
    label: status,
    className: 'bg-gray-100 text-gray-500 border-gray-200',
  }

  return (
    <span
      className={`inline-flex items-center rounded-full border px-2 py-0.5 text-xs font-medium ${config.className}`}
    >
      {config.label}
    </span>
  )
}
