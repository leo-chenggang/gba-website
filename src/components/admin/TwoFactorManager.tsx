'use client'

import { useState } from 'react'

// 两步验证管理（01 §二）：启用/禁用 TOTP 2FA
// 启用流程：①生成 secret + otpauth URL → ②用 Authenticator 扫码/手动录入 → ③输入 6 位动态码确认
export default function TwoFactorManager() {
  const [secret, setSecret] = useState('')
  const [otpauthUrl, setOtpauthUrl] = useState('')
  const [code, setCode] = useState('')
  const [enabled, setEnabled] = useState(false)
  const [msg, setMsg] = useState('')
  const [loading, setLoading] = useState(false)

  const setup = async () => {
    setLoading(true); setMsg('')
    try {
      const res = await fetch('/api/admin/2fa/setup', { method: 'POST' })
      const d = await res.json()
      setSecret(d.secret); setOtpauthUrl(d.otpauthUrl)
    } catch { setMsg('网络错误') } finally { setLoading(false) }
  }

  const verify = async () => {
    if (!code) return
    setLoading(true); setMsg('')
    try {
      const res = await fetch('/api/admin/2fa/verify', {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ secret, code }),
      })
      if (res.ok) { setEnabled(true); setSecret(''); setOtpauthUrl(''); setCode(''); setMsg('✅ 两步验证已启用') }
      else { const d = await res.json().catch(() => ({})); setMsg(d.error || '验证码错误') }
    } catch { setMsg('网络错误') } finally { setLoading(false) }
  }

  const disable = async () => {
    if (!window.confirm('确认禁用两步验证？禁用后登录只需密码')) return
    setLoading(true); setMsg('')
    try {
      const res = await fetch('/api/admin/2fa/disable', { method: 'POST' })
      if (res.ok) { setEnabled(false); setMsg('两步验证已禁用') }
    } catch { setMsg('网络错误') } finally { setLoading(false) }
  }

  return (
    <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-5">
      <h3 className="text-sm font-semibold text-gray-700 mb-3">两步验证（2FA）</h3>

      {!enabled ? (
        !secret ? (
          <div>
            <p className="text-xs text-gray-500 mb-3">启用后，登录除密码外还需输入 Authenticator 动态码，提升账号安全。</p>
            <button onClick={setup} disabled={loading} className="px-4 py-2 bg-brand-navy text-white text-sm rounded-lg hover:bg-brand-navy-soft disabled:opacity-60">
              {loading ? '生成中...' : '启用两步验证'}
            </button>
          </div>
        ) : (
          <div className="space-y-3">
            <div className="rounded-lg bg-gray-50 p-3">
              <p className="text-xs text-gray-600 mb-2">用 Google Authenticator / Authy 扫描二维码，或手动录入下方密钥：</p>
              <p className="text-sm font-mono break-all text-brand-navy mb-2">{secret}</p>
              <p className="text-[11px] text-gray-400 break-all">{otpauthUrl}</p>
            </div>
            <div className="flex gap-2">
              <input value={code} onChange={(e) => setCode(e.target.value)} placeholder="输入 6 位动态码" maxLength={6}
                className="flex-1 px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-brand-navy" />
              <button onClick={verify} disabled={loading || code.length !== 6} className="px-4 py-2 bg-emerald-600 text-white text-sm rounded-lg hover:bg-emerald-500 disabled:opacity-60">
                确认启用
              </button>
            </div>
          </div>
        )
      ) : (
        <div className="flex items-center justify-between">
          <span className="text-sm text-emerald-600 font-medium">✅ 已启用两步验证</span>
          <button onClick={disable} disabled={loading} className="px-4 py-2 text-sm text-red-600 border border-red-200 rounded-lg hover:bg-red-50 disabled:opacity-60">
            禁用
          </button>
        </div>
      )}

      {msg && <p className="text-xs mt-3 text-gray-600">{msg}</p>}
    </div>
  )
}
