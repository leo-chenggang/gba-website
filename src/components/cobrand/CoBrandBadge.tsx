'use client'

import { CoBrandLockup, type CoBrandVariant } from './CoBrandLockup'
import { useCoBrand } from '@/components/gate/ModalSequencer'

// 通用联名徽牌：从 CoBrandContext 读机构名，有联名机构才渲染（无则 null 零残留）
export function CoBrandBadge({
  variant = 'compact',
  className = '',
}: {
  variant?: CoBrandVariant
  className?: string
}) {
  const cobrand = useCoBrand()
  if (!cobrand?.coBrandEnabled || !cobrand.orgName) return null
  return <CoBrandLockup institutionName={cobrand.orgName} variant={variant} className={className} />
}
