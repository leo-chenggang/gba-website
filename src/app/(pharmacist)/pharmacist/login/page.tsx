'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { ShieldCheck } from 'lucide-react'

export default function PharmacistLoginPage() {
  const router = useRouter()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  const submit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    setError('')
    try {
      const res = await fetch('/api/pharmacist/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password }),
      })
      const data = await res.json()
      if (res.ok) {
        router.replace('/pharmacist')
        router.refresh()
      } else {
        setError(data.error || '登录失败')
      }
    } catch {
      setError('网络异常，请重试')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center px-4">
      <div className="w-full max-w-sm">
        <div className="bg-white rounded-2xl shadow-xl border border-gray-100 p-8">
          <div className="flex items-center justify-center gap-2 mb-6">
            <ShieldCheck className="w-8 h-8 text-[#059669]" />
            <h1 className="text-xl font-bold text-[#0F172A]">药剂师工作台</h1>
          </div>
          <form onSubmit={submit} className="space-y-4">
            <div>
              <label className="block text-xs font-medium text-gray-500 mb-1">邮箱</label>
              <input
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                type="email"
                required
                placeholder="pharmacist@gbals.hk"
                className="w-full px-3 py-2.5 rounded-xl border border-gray-200 text-sm focus:outline-none focus:border-[#059669]/50 focus:ring-2 focus:ring-[#059669]/10"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-gray-500 mb-1">密码</label>
              <input
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                type="password"
                required
                placeholder="••••••••"
                className="w-full px-3 py-2.5 rounded-xl border border-gray-200 text-sm focus:outline-none focus:border-[#059669]/50 focus:ring-2 focus:ring-[#059669]/10"
              />
            </div>
            {error && <p className="text-sm text-[#DC2626]">{error}</p>}
            <button
              type="submit"
              disabled={loading}
              className="w-full py-2.5 bg-[#059669] text-white font-semibold rounded-xl hover:bg-[#047857] transition-colors disabled:opacity-50"
            >
              {loading ? '登录中…' : '登录'}
            </button>
          </form>
          <p className="text-xs text-gray-400 mt-4 text-center">测试账号：pharmacist@gbals.hk / Pharm@2026</p>
        </div>
      </div>
    </div>
  )
}
