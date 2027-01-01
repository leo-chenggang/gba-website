'use client'

import { useEffect, useRef, useState } from 'react'
import { X, Phone, Copy, Check, Loader2 } from 'lucide-react'

// P3_02 不遮挡首页的合作端机构码准入弹窗
// 桌面：轻量雾面居中偏下浮卡（首页遮挡度 ~28%）；移动：底部悬浮圆角卡
// 未验码禁用 ESC / 点击遮罩关闭（防绕过准入）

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

export function InstitutionGateModal({
  officialPhone,
  onUnlock,
  onClose,
}: {
  officialPhone: string
  onUnlock: (payload: UnlockPayload) => void
  onClose?: () => void
}) {
  const [code, setCode] = useState('')
  const [state, setState] = useState<'default' | 'validating' | 'error' | 'success'>('default')
  const [errorMsg, setErrorMsg] = useState('')
  const [orgName, setOrgName] = useState('')
  const [copied, setCopied] = useState(false)
  const inputRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    inputRef.current?.focus()
  }, [])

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
      aria-modal="true"
      aria-label="合作机构专属入口"
      className="fixed inset-0 z-[var(--z-modal-backdrop)] flex items-end justify-center bg-gradient-to-b from-[#0F3A45]/6 via-[#0F3A45]/12 to-[#0F3A45]/20 backdrop-blur-[6px] sm:items-center"
      style={{ paddingTop: 'env(safe-area-inset-top)', paddingBottom: 'env(safe-area-inset-bottom)' }}
    >
      <div className="w-[calc(100vw-24px)] max-w-[440px] rounded-[20px] border border-white/60 bg-white/90 px-7 py-6 shadow-[0_24px_64px_-16px_rgba(15,58,69,0.18)] backdrop-blur-[22px] sm:px-8 sm:py-7 sm:pt-[6vh]">
        {/* 卡顶极细金线 */}
        <div className="mx-auto mb-4 h-[2px] w-14 bg-gradient-to-r from-transparent via-[#B39359]/80 to-transparent" />

        {state !== 'success' && onClose && (
          <button
            type="button"
            onClick={onClose}
            aria-label="关闭"
            className="absolute right-2 top-2 flex h-11 w-11 items-center justify-center rounded-lg text-gray-500 hover:bg-gray-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-700"
            style={{ right: 'max(0.5rem, env(safe-area-inset-right))' }}
          >
            <X className="h-5 w-5" />
          </button>
        )}

        <p className="text-center text-[11px] tracking-[0.14em] text-[#B39359]">
          PORTAL ACCESS · 合作机构专属入口
        </p>
        <h2 className="mt-1.5 text-center text-[22px] font-semibold text-[#122126] sm:text-xl">
          {state === 'success' ? '已识别合作机构' : '请输入合作端机构码'}
        </h2>
        <p className="mt-2 text-center text-sm leading-relaxed text-[#485B61]">
          {state === 'success'
            ? `已识别合作机构：${orgName}`
            : '输入专属机构码后，将为您呈现贵机构联合定制的跨境健康服务页面与方案测算工具。'}
        </p>

        {state === 'success' ? (
          <div className="mt-4 flex items-center justify-center gap-2 text-[#0F5C4A]">
            <Check className="h-5 w-5" />
            <span className="text-sm">即将进入联合专属门户…</span>
          </div>
        ) : (
          <>
            <div className="mt-5">
              <input
                ref={inputRef}
                value={code}
                onChange={(e) => {
                  setCode(e.target.value)
                  if (state === 'error') setState('default')
                }}
                onKeyDown={(e) => e.key === 'Enter' && submit()}
                placeholder="例如：GB-WHA-7K9P-3M2X"
                autoComplete="off"
                spellCheck={false}
                className={`h-12 w-full rounded-xl border px-4 text-[16px] uppercase tracking-[0.12em] text-[#122126] outline-none transition ${
                  state === 'error'
                    ? 'animate-[shake_240ms] border-[#B42318]'
                    : 'border-gray-200 focus:border-[#0F3A45]'
                }`}
              />
              {state === 'error' && (
                <p className="mt-1.5 text-xs text-[#B42318]">{errorMsg}</p>
              )}
            </div>

            <button
              type="button"
              onClick={submit}
              disabled={state === 'validating'}
              className="mt-3 flex h-[46px] w-full items-center justify-center gap-2 rounded-xl bg-[#0F3A45] text-sm font-medium text-white transition hover:bg-[#0B2D36] disabled:opacity-60"
            >
              {state === 'validating' ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  正在校验…
                </>
              ) : (
                '进入联合专属门户 →'
              )}
            </button>
          </>
        )}

        {state !== 'success' && (
          <>
            <div className="my-4 flex items-center gap-3 text-xs text-[#708288]">
              <span className="h-px flex-1 bg-gray-200" />
              尚无机构码或需临时体验
              <span className="h-px flex-1 bg-gray-200" />
            </div>

            <div className="flex items-center justify-between rounded-xl bg-[#FAF9F6] px-4 py-3">
              <div>
                <div className="text-xs text-[#485B61]">致电港壹医官网，快速申领临时体验码</div>
                <div className="mt-0.5 font-mono text-sm font-semibold text-[#122126]">
                  {officialPhone || '（待配置官网联系电话）'}
                </div>
              </div>
              <div className="flex items-center gap-2">
                {officialPhone && (
                  <a
                    href={`tel:${officialPhone.replace(/[^\d+]/g, '')}`}
                    className="inline-flex items-center gap-1 rounded-full bg-[#0F3A45] px-3 py-1.5 text-xs text-white"
                  >
                    <Phone className="h-3.5 w-3.5" />
                    拨打电话
                  </a>
                )}
                {officialPhone && (
                  <button
                    onClick={copyPhone}
                    aria-live="polite"
                    className="inline-flex items-center gap-1 rounded-full border border-gray-300 px-3 py-1.5 text-xs text-gray-600 hover:bg-gray-100"
                  >
                    {copied ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
                    {copied ? '已复制' : '复制号码'}
                  </button>
                )}
              </div>
            </div>
          </>
        )}

        <p className="mt-4 text-center text-[11px] text-[#708288]">
          联合呈现：大湾区香港医生协会 × 大湾区生命科技有限公司
        </p>
      </div>
    </div>
  )
}
