'use client'

import { formatCoBrandText, CO_BRAND_FIXED_PARTNERS } from '@/lib/cobrand'

// P3_02 全站三方联名 Lockup（10 大触点通用组件）
// {机构名} 视觉主角 + 香槟金 × + 港澳双背书沉稳退后半阶

export type CoBrandVariant =
  | 'compact'
  | 'minimal'
  | 'stacked'
  | 'hero'
  | 'card-header'
  | 'footer'
  | 'print-masthead'
  | 'admin-badge'

export function CoBrandLockup({
  institutionName,
  variant = 'compact',
  className = '',
}: {
  institutionName?: string | null
  variant?: CoBrandVariant
  className?: string
}) {
  const clean = institutionName?.trim()
  const full = formatCoBrandText(clean)

  if (variant === 'minimal' || variant === 'compact') {
    return (
      <span className={`inline-flex min-w-0 items-center gap-1.5 text-sm ${className}`}>
        <span className="truncate font-semibold text-[#122126]">
          {clean || '港壹医联合门户'}
        </span>
        <span aria-hidden className="text-[0.82em] text-[#B39359]">
          ×
        </span>
        <span className="truncate text-[0.82em] font-normal text-[#485B61]">
          {CO_BRAND_FIXED_PARTNERS.join(' · ')}
        </span>
      </span>
    )
  }

  if (variant === 'stacked' || variant === 'footer' || variant === 'card-header') {
    return (
      <div className={`text-sm leading-relaxed ${className}`}>
        {clean && <div className="font-semibold text-[#122126]">{clean}</div>}
        <div className="text-[0.85em] text-[#485B61]">
          <span aria-hidden className="text-[#B39359]">
            {clean ? '× ' : ''}
          </span>
          {CO_BRAND_FIXED_PARTNERS.join(' × ')}
        </div>
      </div>
    )
  }

  if (variant === 'hero') {
    return (
      <span
        className={`inline-flex items-center gap-2 rounded-full border border-[#B39359]/30 bg-white/75 px-4 py-1.5 text-sm ${className}`}
      >
        <span className="font-semibold text-[#122126]">{clean || '港壹医'}</span>
        <span aria-hidden className="text-[#B39359]">
          ×
        </span>
        <span className="text-[0.85em] text-[#485B61]">
          {CO_BRAND_FIXED_PARTNERS.join(' × ')}
        </span>
      </span>
    )
  }

  if (variant === 'print-masthead') {
    return (
      <div className={`text-[#122126] ${className}`}>
        <div className="text-base font-semibold">{full}</div>
      </div>
    )
  }

  // admin-badge
  return (
    <span className={`rounded bg-gray-100 px-2 py-0.5 text-xs text-gray-600 ${className}`}>
      联名视角：{full}
    </span>
  )
}
