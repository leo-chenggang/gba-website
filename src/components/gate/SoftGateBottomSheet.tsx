'use client'

import { useEffect, useRef, useState } from 'react'
import { X, Phone, Copy, Check, Loader2 } from 'lucide-react'

interface UnlockPayload {
  orgId: string
  orgName: string
  shortName: string
  coBrandEnabled: boolean
  coBrandText: string
}

function getDeviceKey(): string {
  const KEY = 'gbals_device_key'
  try {
    let k = window.localStorage.getItem(KEY)
    if (!k) {
      k = crypto.randomUUID()
      window.localStorage.setItem(KEY, k)
    }
    return k
  } catch {
    return crypto.randomUUID()
  }
}

// FIX_03 §3.2 Bug2：Soft-Gate 非模态底部抽屉（公开页首次访问）
// 非模态（aria-modal="false"）无全屏遮罩，汉堡菜单原生可点，不阻断首屏信任建立
export function SoftGateBottomSheet({
  officialPhone,
  onUnlock,
  onDismiss,
}: {
  officialPhone: string
  onUnlock: (payload: UnlockPayload) => void
  onDismiss: () => void
}) {
  const [code, setCode] = useState('')
  const [state, setState] = useState<'default' | 'validating' | 'error' | 'success'>('default')
  const [errorMsg, setErrorMsg] = useState('')
  const [orgName, setOrgName] = useState('')
  const [copied, setCopied] = useState(false)
  const inputRef = useRef<HTMLInputElement>(null)

  async function submit() {
    const trimmed = code.trim()
    if (!trimmed) {
      setState('error')
      setErrorMsg('请输入机构码')
      return
    }
    setState('validating')
    setErrorMsg('')
    try {
      const res = await fetch('/api/gate/verify', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'X-Requested-With': 'gbals-gate' },
        body: JSON.stringify({ institutionCode: trimmed, deviceKey: getDeviceKey() }),
      })
      const d = await res.json()
      if (res.ok && d?.data) {
        setOrgName(d.data.orgName)
        setState('success')
        setTimeout(() => onUnlock(d.data), 560)
      } else {
        setState('error')
        setErrorMsg(d?.error?.message ?? '机构码无效或暂不可用')
      }
    } catch {
      setState('error')
      setErrorMsg('网络异常，请稍后重试')
    }
  }

  function copyPhone() {
    navigator.clipboard?.writeText(officialPhone).then(() => {
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    })
  }

  return (
    <div
      role="dialog"
      aria-modal="false"
      aria-label="合作机构专属入口"
      className="fixed inset-x-0 bottom-0 z-[var(--z-soft-gate)]"
      style={{ paddingBottom: 'env(safe-area-inset-bottom)' }}
    >
      <div className="mx-auto w-full max-w-lg rounded-t-2xl border-t border-white/60 bg-white/95 px-5 pt-3 pb-4 shadow-[0_-8px_32px_-12px_rgba(15,58,69,0.22)] backdrop-blur-xl">
        {/* 顶部拖拽条 */}
        <div className="mx-auto mb-2 h-1 w-10 rounded-full bg-gray-200" aria-hidden="true" />

        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <p className="text-[11px] tracking-[0.14em] text-[#B39359]">
              PORTAL ACCESS · 合作机构专属入口
            </p>
            <h2 className="mt-0.5 text-base font-semibold text-[#122126]">
              {state === 'success' ? '已识别合作机构' : '输入机构码，开启联合专属服务'}
            </h2>
          </div>
          <button
            type="button"
            onClick={onDismiss}
            aria-label="收起"
            className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg text-gray-400 hover:bg-gray-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-700"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {state === 'success' ? (
          <div className="mt-3 flex items-center gap-2 text-[#0F5C4A]">
            <Check className="h-5 w-5" />
            <span className="text-sm">已识别合作机构：{orgName}，即将进入联合专属门户…</span>
          </div>
        ) : (
          <div className="mt-3 flex gap-2">
            <input
              ref={inputRef}
              value={code}
              onChange={(e) => {
                setCode(e.target.value)
                if (state === 'error') setState('default')
              }}
              onKeyDown={(e) => e.key === 'Enter' && submit()}
              placeholder="机构码，如 GB-WHA-7K9P-3M2X"
              autoComplete="off"
              spellCheck={false}
              className={`h-12 min-w-0 flex-1 rounded-xl border px-4 text-[16px] uppercase tracking-[0.08em] text-[#122126] outline-none transition ${
                state === 'error' ? 'border-[#B42318]' : 'border-gray-200 focus:border-[#0F3A45]'
              }`}
            />
            <button
              type="button"
              onClick={submit}
              disabled={state === 'validating'}
              className="flex h-12 shrink-0 items-center justify-center gap-1.5 rounded-xl bg-[#0F3A45] px-4 text-sm font-medium text-white transition hover:bg-[#0B2D36] disabled:opacity-60"
            >
              {state === 'validating' ? <Loader2 className="h-4 w-4 animate-spin" /> : '进入 →'}
            </button>
          </div>
        )}

        {state === 'error' && <p className="mt-1.5 text-xs text-[#B42318]">{errorMsg}</p>}

        {state !== 'success' && (
          <div className="mt-2.5 flex items-center justify-between rounded-lg bg-[#FAF9F6] px-3 py-2 text-xs">
            <span className="text-[#485B61]">尚无机构码？致电申领临时体验码</span>
            <span className="flex items-center gap-2">
              <span className="font-mono font-semibold text-[#122126]">
                {officialPhone || '（待配置）'}
              </span>
              {officialPhone && (
                <>
                  <a
                    href={`tel:${officialPhone.replace(/[^\d+]/g, '')}`}
                    className="inline-flex items-center gap-1 rounded-full bg-[#0F3A45] px-2.5 py-1 text-white"
                  >
                    <Phone className="h-3 w-3" /> 拨打
                  </a>
                  <button
                    onClick={copyPhone}
                    aria-live="polite"
                    className="inline-flex items-center gap-1 rounded-full border border-gray-300 px-2.5 py-1 text-gray-600 hover:bg-gray-100"
                  >
                    {copied ? <Check className="h-3 w-3" /> : <Copy className="h-3 w-3" />}
                    {copied ? '已复制' : '复制'}
                  </button>
                </>
              )}
            </span>
          </div>
        )}
      </div>
    </div>
  )
}
