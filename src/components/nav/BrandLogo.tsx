'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'

export interface BrandLogoProps {
  href: string
  brandLabel: string
  logoSrc: string
  className?: string
  onClick?: () => void
}

// FIX_03 §2 Bug1：Logo 无障碍名称重复修复（单一定源 Canonical Name）
// 装饰性图片（alt="" + aria-hidden="true"）+ 可见文字，避免屏幕阅读器读两遍
export function BrandLogo({
  href,
  brandLabel,
  logoSrc,
  className = '',
  onClick,
}: BrandLogoProps) {
  const pathname = usePathname()
  const isHome = pathname === href

  return (
    <Link
      href={href}
      onClick={onClick}
      aria-current={isHome ? 'page' : undefined}
      className={`inline-flex min-h-[44px] items-center gap-2 shrink-0 whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-current ${className}`}
    >
      <img
        src={logoSrc}
        alt=""
        aria-hidden="true"
        width={28}
        height={28}
        decoding="async"
        className="h-7 w-7 shrink-0 object-contain"
      />
      <span className="text-base font-semibold tracking-tight leading-none">
        {brandLabel}
      </span>
    </Link>
  )
}
