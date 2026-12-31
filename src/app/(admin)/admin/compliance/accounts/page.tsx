'use client'

import { useEffect, useState } from 'react'

interface Account {
  id: number
  email: string
  companyName: string
  accessCode: string
  isActive: boolean
  lastLoginAt: string | null
  createdAt: string
}

const EMPTY = { email: '', password: '', companyName: '' }

export default function PartnerAccountsPage() {
  const [accounts, setAccounts] = useState<Account[]>([])
  const [loading, setLoading] = useState(true)
  const [form, setForm] = useState({ ...EMPTY })
  const [saving, setSaving] = useState(false)
  const [editId, setEditId] = useState<number | null>(null)
  const [editForm, setEditForm] = useState<{ companyName: string; isActive: boolean; password: string } | null>(null)

  const load = () =>
    fetch('/api/admin/partner-accounts')
      .then((r) => r.json())
      .then((d) => { setAccounts(d); setLoading(false) })

  useEffect(() => { load() }, [])

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault()
    setSaving(true)
    try {
      const res = await fetch('/api/admin/partner-accounts', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      })
      if (!res.ok) {
        const err = await res.json().catch(() => ({}))
        alert(err.error || '创建失败')
      } else {
        setForm({ ...EMPTY })
        load()
      }
    } catch { alert('网络错误，请重试') }
    finally { setSaving(false) }
  }

  const startEdit = (a: Account) => {
    setEditId(a.id)
    setEditForm({ companyName: a.companyName, isActive: a.isActive, password: '' })
  }

  const handleEditSave = async () => {
    if (!editForm || editId === null) return
    try {
      const res = await fetch(`/api/admin/partner-accounts/${editId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(editForm),
      })
      if (!res.ok) { const e = await res.json().catch(() => ({})); alert(e.error || '保存失败') }
      else { setEditId(null); setEditForm(null); load() }
    } catch { alert('网络错误') }
  }

  const handleToggle = async (a: Account) => {
    try {
      await fetch(`/api/admin/partner-accounts/${a.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ isActive: !a.isActive }),
      })
      load()
    } catch { alert('操作失败') }
  }

  if (loading) return <div className="text-gray-500">加载中...</div>

  return (
    <div>
      <div className="mb-6">
        <h2 className="text-2xl font-bold text-gray-800">授权账号管理</h2>
        <p className="text-sm text-gray-500 mt-1">共 {accounts.length} 个合作方账号 · 账号与管理员后台完全隔离</p>
      </div>

      {/* 新增表单 */}
      <form onSubmit={handleAdd} className="bg-white rounded-xl border border-gray-200 p-5 mb-6">
        <h3 className="font-semibold text-brand-navy mb-4">新建授权账号</h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">公司名 *</label>
            <input value={form.companyName} onChange={(e) => setForm({ ...form, companyName: e.target.value })} required
              className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-brand-navy" />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">邮箱 *</label>
            <input type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} required
              className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-brand-navy" />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">初始密码 *</label>
            <input type="text" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} required
              className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-brand-navy" />
          </div>
        </div>
        <button type="submit" disabled={saving}
          className="mt-4 px-5 py-2 bg-brand-navy text-white rounded-lg text-sm font-semibold hover:bg-brand-navy-soft disabled:opacity-60">
          {saving ? '创建中...' : '创建账号'}
        </button>
      </form>

      {/* 账号列表 */}
      <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
        <table className="w-full text-sm">
          <thead>
            <tr className="bg-brand-navy text-white text-left">
              <th className="px-4 py-2.5 font-semibold">公司名</th>
              <th className="px-4 py-2.5 font-semibold">邮箱</th>
              <th className="px-4 py-2.5 font-semibold">授权码</th>
              <th className="px-4 py-2.5 font-semibold">状态</th>
              <th className="px-4 py-2.5 font-semibold">最近登录</th>
              <th className="px-4 py-2.5 font-semibold">操作</th>
            </tr>
          </thead>
          <tbody>
            {accounts.map((a) => (
              <tr key={a.id} className="border-t border-gray-100">
                <td className="px-4 py-3 font-medium text-gray-800">{a.companyName}</td>
                <td className="px-4 py-3 text-gray-600">{a.email}</td>
                <td className="px-4 py-3"><code className="bg-gray-100 px-2 py-0.5 rounded text-[12px]">{a.accessCode}</code></td>
                <td className="px-4 py-3">
                  <button onClick={() => handleToggle(a)}
                    className={`px-2.5 py-1 rounded-full text-[11px] font-semibold ${a.isActive ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-600'}`}>
                    {a.isActive ? '启用' : '已禁用'}
                  </button>
                </td>
                <td className="px-4 py-3 text-gray-500 text-[12px]">{a.lastLoginAt ? new Date(a.lastLoginAt).toLocaleString('zh-CN') : '—'}</td>
                <td className="px-4 py-3">
                  <button onClick={() => startEdit(a)} className="text-sm text-amber-700 hover:underline">编辑</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* 编辑弹窗 */}
      {editId !== null && editForm && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl p-6 w-full max-w-md space-y-4">
            <h3 className="font-semibold text-brand-navy">编辑账号</h3>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">公司名</label>
              <input value={editForm.companyName} onChange={(e) => setEditForm({ ...editForm, companyName: e.target.value })}
                className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm" />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">重置密码（留空则不修改）</label>
              <input type="text" value={editForm.password} onChange={(e) => setEditForm({ ...editForm, password: e.target.value })}
                className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm" placeholder="留空保持原密码" />
            </div>
            <label className="flex items-center gap-2 text-sm">
              <input type="checkbox" checked={editForm.isActive} onChange={(e) => setEditForm({ ...editForm, isActive: e.target.checked })} />
              账号启用
            </label>
            <div className="flex gap-2 pt-2">
              <button onClick={handleEditSave} className="px-4 py-2 bg-brand-navy text-white rounded-lg text-sm">保存</button>
              <button onClick={() => { setEditId(null); setEditForm(null) }} className="px-4 py-2 border border-gray-200 rounded-lg text-sm">取消</button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
