'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'

export default function PartnerLoginPage() {
  const router = useRouter()
  const [mode, setMode] = useState<'email' | 'code'>('email')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [accessCode, setAccessCode] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    setError('')

    const body = mode === 'email' ? { email, password } : { accessCode }
    const res = await fetch('/api/partner/auth', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
    })

    if (res.ok) {
      router.push('/compliance/partner')
      router.refresh()
    } else {
      const data = await res.json().catch(() => ({}))
      setError(data.error || '登录失败，请重试')
      setLoading(false)
    }
  }

  const tabCls = (active: boolean) =>
    `flex-1 py-2.5 text-sm font-semibold rounded-lg transition-all ${
      active ? 'bg-[var(--brand-navy)] text-white' : 'text-gray-500 hover:bg-gray-100'
    }`

  return (
    <div className="min-h-screen bg-[var(--brand-navy)] flex items-center justify-center px-4 py-10">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-sm p-8">
        <div className="text-center mb-8">
          <div className="w-14 h-14 bg-[var(--brand-gold)] rounded-2xl flex items-center justify-center text-[var(--brand-navy)] font-bold text-2xl mx-auto mb-4">
            G
          </div>
          <h1 className="text-xl font-bold text-gray-800">合作方合规模块</h1>
          <p className="text-sm text-gray-400 mt-1">港壹医 · 授权账号登录</p>
        </div>

        {/* 登录方式切换 */}
        <div className="flex gap-1 bg-gray-100 rounded-xl p-1 mb-6">
          <button type="button" onClick={() => { setMode('email'); setError('') }} className={tabCls(mode === 'email')}>
            账号登录
          </button>
          <button type="button" onClick={() => { setMode('code'); setError('') }} className={tabCls(mode === 'code')}>
            授权码登录
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          {mode === 'email' ? (
            <>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">邮箱</label>
                <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} required
                  placeholder="请输入登录邮箱"
                  className="w-full px-4 py-2.5 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[var(--brand-navy)] focus:border-transparent" />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">密码</label>
                <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} required
                  placeholder="请输入密码"
                  className="w-full px-4 py-2.5 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[var(--brand-navy)] focus:border-transparent" />
              </div>
            </>
          ) : (
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">授权码</label>
              <input value={accessCode} onChange={(e) => setAccessCode(e.target.value)} required
                placeholder="请输入管理员发放的授权码"
                className="w-full px-4 py-2.5 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[var(--brand-navy)] focus:border-transparent" />
            </div>
          )}

          {error && <p className="text-sm text-red-500 text-center">{error}</p>}

          <button type="submit" disabled={loading}
            className="w-full py-2.5 bg-[var(--brand-navy)] text-white rounded-lg text-sm font-semibold hover:bg-brand-navy-soft transition-colors disabled:opacity-60">
            {loading ? '登录中...' : '登 录'}
          </button>
        </form>

        <p className="text-xs text-gray-400 text-center mt-6">
          本模块仅供授权合作方查阅合规资料，访问行为将被记录审计。
        </p>
      </div>
    </div>
  )
}
