'use client'

import {
  createContext,
  useContext,
  useState,
  useEffect,
  type ReactNode,
} from 'react'
import { InstitutionGateModal } from './InstitutionGateModal'
import { SoftGateBottomSheet } from './SoftGateBottomSheet'
import { Cny2027PopupModal } from '@/components/festivals/Cny2027PopupModal'
import { isCny2027Active } from '@/lib/config/festivals'

// ════════════════════════════════════════════════════════════════
// FIX_03 §3.2/§3.4 双模门禁 + 单活浮层状态机
//   GateMode：'soft'（公开页非模态 Bottom Sheet，汉堡原生可点）
//             'hard'（受限路由模态弹窗，44×44 关闭按钮）
//   羊年弹窗优先级最高（时间窗内先弹），关闭后未验码再接 gate
// ════════════════════════════════════════════════════════════════

export type GateMode = 'soft' | 'hard'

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

function canShowGoat(): boolean {
  // 每次进入首页都弹（时间窗内）；用户要求不设 24h 频控
  return isCny2027Active()
}

export function ModalSequencer({
  initialUnlocked,
  initialOrg,
  officialPhone,
  gateMode = 'soft',
  children,
}: {
  initialUnlocked: boolean
  initialOrg: CoBrandState | null
  officialPhone: string
  gateMode?: GateMode
  children: ReactNode
}) {
  const [modal, setModal] = useState<Modal>('none')
  const [org, setOrg] = useState<CoBrandState | null>(initialOrg)
  const [needGateAfterGoat, setNeedGateAfterGoat] = useState(false)
  // Soft-Gate 收起后本次会话不再弹（避免反复打扰）；Hard-Gate 不适用（受限路由必须验码）
  const [softGateDismissed, setSoftGateDismissed] = useState(false)

  // 首次挂载：羊年弹窗优先启动，关闭后未验码接 gate
  useEffect(() => {
    if (canShowGoat()) {
      setNeedGateAfterGoat(!initialUnlocked)
      setModal('goat_blessing')
    } else if (!initialUnlocked && !(gateMode === 'soft' && softGateDismissed)) {
      setModal('gate')
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [initialUnlocked])

  // 节日导航徽章点击重播羊年祝福
  useEffect(() => {
    const onReplay = () => {
      if (isCny2027Active()) setModal('goat_blessing')
    }
    window.addEventListener('gba:replay-cny', onReplay)
    return () => window.removeEventListener('gba:replay-cny', onReplay)
  }, [])

  function handleGoatClose() {
    if (needGateAfterGoat) {
      setNeedGateAfterGoat(false)
      setModal('gate')
    } else {
      setModal('none')
    }
  }

  function dismissSoftGate() {
    setSoftGateDismissed(true)
    setModal('none')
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
    setSoftGateDismissed(true)
    setModal('none')
  }

  return (
    <CoBrandContext.Provider value={org}>
      {children}
      {modal === 'gate' &&
        (gateMode === 'hard' ? (
          <InstitutionGateModal
            officialPhone={officialPhone}
            onUnlock={handleUnlock}
            onClose={dismissSoftGate}
          />
        ) : (
          <SoftGateBottomSheet
            officialPhone={officialPhone}
            onUnlock={handleUnlock}
            onDismiss={dismissSoftGate}
          />
        ))}
      {modal === 'goat_blessing' && (
        <Cny2027PopupModal initialActive onClose={handleGoatClose} />
      )}
    </CoBrandContext.Provider>
  )
}
