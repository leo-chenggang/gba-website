'use client'

import {
  createContext,
  useContext,
  useState,
  useEffect,
  type ReactNode,
} from 'react'
import { InstitutionGateModal } from './InstitutionGateModal'
import { Cny2027PopupModal } from '@/components/festivals/Cny2027PopupModal'
import { isCny2027Active } from '@/lib/config/festivals'

// ════════════════════════════════════════════════════════════════
// P3_02 全局弹窗时序状态机：activeModal 只允许 'none' | 'gate' | 'goat_blessing'
// 铁律：严禁 gate 与 goat 双弹窗并存。
// 时序（2026-12-31 调整）：羊年弹窗优先启动（P2_01 首页短动画）——
//   首次访问无论是否已验码，只要时间窗内 + 24h 频控允许，先弹 5.5s 羊年祝福，
//   羊年弹窗关闭后：未验码 → 机构码准入 gate；已验码 → 直接进入首页。
// ════════════════════════════════════════════════════════════════

interface CoBrandState {
  orgName: string
  shortName: string
  coBrandEnabled: boolean
}

const CoBrandContext = createContext<CoBrandState | null>(null)

export function useCoBrand(): CoBrandState | null {
  return useContext(CoBrandContext)
}

type Modal = 'none' | 'gate' | 'goat_blessing'

const GOAT_STORAGE_KEY = 'gy_goat_2027_last_shown_at'

function canShowGoat(): boolean {
  if (!isCny2027Active()) return false
  try {
    const last = window.localStorage.getItem(GOAT_STORAGE_KEY)
    if (!last) return true
    return Date.now() - Number(last) >= 86_400_000
  } catch {
    return true
  }
}

export function ModalSequencer({
  initialUnlocked,
  initialOrg,
  officialPhone,
  children,
}: {
  initialUnlocked: boolean
  initialOrg: CoBrandState | null
  officialPhone: string
  children: ReactNode
}) {
  const [modal, setModal] = useState<Modal>('none')
  const [org, setOrg] = useState<CoBrandState | null>(initialOrg)
  // 羊年弹窗关闭后是否需要接 gate（未验码时）
  const [needGateAfterGoat, setNeedGateAfterGoat] = useState(false)

  // 首次挂载：羊年弹窗优先启动（时间窗 + 24h 频控）
  useEffect(() => {
    if (canShowGoat()) {
      window.localStorage.setItem(GOAT_STORAGE_KEY, String(Date.now()))
      setNeedGateAfterGoat(!initialUnlocked)
      setModal('goat_blessing')
    } else if (!initialUnlocked) {
      // 频控已弹过（24h 内），未验码 → 直接 gate
      setModal('gate')
    }
  }, [initialUnlocked])

  // 节日导航徽章点击重播羊年祝福（跨组件事件）
  useEffect(() => {
    const onReplay = () => {
      if (isCny2027Active()) setModal('goat_blessing')
    }
    window.addEventListener('gba:replay-cny', onReplay)
    return () => window.removeEventListener('gba:replay-cny', onReplay)
  }, [])

  // 羊年弹窗关闭回调：未验码 → 接 gate；已验码 → 进入首页
  function handleGoatClose() {
    if (needGateAfterGoat) {
      setNeedGateAfterGoat(false)
      setModal('gate')
    } else {
      setModal('none')
    }
  }

  function handleUnlock(payload: {
    orgName: string
    shortName: string
    coBrandEnabled: boolean
  }) {
    setOrg({
      orgName: payload.orgName,
      shortName: payload.shortName,
      coBrandEnabled: payload.coBrandEnabled,
    })
    setNeedGateAfterGoat(false)
    setModal('none')
  }

  return (
    <CoBrandContext.Provider value={org}>
      {children}
      {modal === 'gate' && (
        <InstitutionGateModal officialPhone={officialPhone} onUnlock={handleUnlock} />
      )}
      {modal === 'goat_blessing' && (
        <Cny2027PopupModal initialActive onClose={handleGoatClose} />
      )}
    </CoBrandContext.Provider>
  )
}
