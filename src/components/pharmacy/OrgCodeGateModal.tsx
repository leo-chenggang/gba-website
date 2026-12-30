'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { useAiChat } from '@/context/AiChatContext'
import { Shield, X } from 'lucide-react'

// ════════════════════════════════════════════════════════════════
// LC-ONE V4.0 B端专属管理码准入弹窗（src/components/pharmacy/OrgCodeGateModal.tsx）
// 输入自动转大写/去空格；连续错误 5 次 60 秒冷却；成功刷新应用白标
// ════════════════════════════════════════════════════════════════

export default function OrgCodeGateModal() {
  const { orgGateOpen, closeOrgGate } = useAiChat()
  const router = useRouter()
  const [code, setCode] = useState('')
  const [error, setError] = useState('')
  const [failCount, setFailCount] = useState(0)
  const [cooling, setCooling] = useState(false)
  const [loading, setLoading] = useState(false)

  if (!orgGateOpen) return null

  const submit = async (e?: React.FormEvent) => {
    e?.preventDefault()
    if (cooling) return
    const clean = code.trim().toUpperCase()
    if (!clean) return
    setLoading(true)
    setError('')
    try {
      const res = await fetch(`/api/org/verify?code=${encodeURIComponent(clean)}`)
      const data = await res.json()
      if (res.ok && data.valid) {
        closeOrgGate()
        setCode('')
        setFailCount(0)
        router.refresh()
      } else {
        const next = failCount + 1
        setFailCount(next)
        setError(data.error || '该机构管理码无效或已暂停，请联系您的专属服务顾问')
        if (next >= 5) {
          setCooling(true)
          setTimeout(() => {
            setCooling(false)
            setFailCount(0)
          }, 60000)
        }
      }
    } catch {
      setError('网络异常，请重试')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="fixed inset-0 z-[70] flex items-center justify-center p-4" role="dialog" aria-modal="true">
      <div className="absolute inset-0 bg-black/40 backdrop-blur-sm" onClick={closeOrgGate} />
      <div className="relative bg-white rounded-2xl shadow-xl max-w-md w-full p-6">
        <button onClick={closeOrgGate} className="absolute top-4 right-4 text-gray-400 hover:text-gray-600">
          <X className="w-5 h-5" />
        </button>
        <div className="flex items-center gap-3 mb-4">
          <div className="w-11 h-11 rounded-full bg-[var(--brand-navy)]/10 flex items-center justify-center">
            <Shield className="w-6 h-6 text-[var(--brand-navy)]" />
          </div>
          <div>
            <h2 className="text-lg font-bold text-[#0F172A]">绑定专属服务机构</h2>
            <p className="text-xs text-gray-500">保护客户隐私与专属权益，不改变原服务归属</p>
          </div>
        </div>

        <form onSubmit={submit} className="space-y-3">
          <input
            value={code}
            onChange={(e) => setCode(e.target.value.toUpperCase())}
            placeholder="输入机构管理码（如 AIA-HK）"
            autoFocus
            disabled={cooling}
            className="w-full px-4 py-3 rounded-xl border border-gray-200 text-sm font-mono tracking-wider focus:outline-none focus:border-[var(--brand-navy)]/50 focus:ring-2 focus:ring-[var(--brand-navy)]/10"
          />
          {error && <p className="text-sm text-[#DC2626]">{error}</p>}
          {cooling && <p className="text-sm text-amber-600">尝试次数过多，请 60 秒后再试</p>}
          <button
            type="submit"
            disabled={loading || cooling || !code.trim()}
            className="w-full py-2.5 bg-[var(--brand-navy)] text-white font-semibold rounded-xl hover:opacity-90 transition-opacity disabled:opacity-50"
          >
            {loading ? '校验中…' : '确认绑定'}
          </button>
        </form>

        <p className="text-xs text-gray-400 mt-4 text-center">没有管理码？联系您的保险 / 私行 / 健管顾问获取</p>
      </div>
    </div>
  )
}
