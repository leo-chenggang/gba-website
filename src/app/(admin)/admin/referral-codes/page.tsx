'use client'

import { useEffect, useState, useCallback } from 'react'
import { Plus, Pencil, Trash2, Network } from 'lucide-react'

// 統一機構代碼管理（單一數據源）：機構名 + 機構代碼 CRUD
// 機構代碼是全域轉介溯源的字典表，醫美中心/健康管理/聯繫我們均引用此表（只顯示 + 校驗，不管理）

interface ReferralPartner {
  id: number
  name: string
  code: string | null
  sortOrder: number
  isActive: boolean
}

const inputCls = 'w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#A65A6A]'

export default function ReferralCodesAdminPage() {
  const [rows, setRows] = useState<ReferralPartner[]>([])
  const [loading, setLoading] = useState(true)
  const [form, setForm] = useState({ name: '', code: '', sortOrder: 0 })
  const [editId, setEditId] = useState<number | null>(null)
  const [edit, setEdit] = useState<Partial<ReferralPartner>>({})

  const load = useCallback(async () => {
    setLoading(true)
    try {
      const data = await fetch('/api/referral-partners?all=1', { cache: 'no-store' }).then((r) => r.json())
      setRows(data || [])
    } catch { /* 忽略加載錯誤 */ }
    setLoading(false)
  }, [])

  useEffect(() => { load() }, [load])

  const add = async () => {
    if (!form.name.trim()) return alert('機構名為必填')
    if (!form.code.trim()) return alert('機構代碼為必填')
    const row = await fetch('/api/referral-partners', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(form) }).then((r) => r.json())
    if (row.error) return alert(row.error)
    setForm({ name: '', code: '', sortOrder: 0 }); load()
  }

  const saveEdit = async () => {
    const row = await fetch('/api/referral-partners', { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ id: editId, ...edit }) }).then((r) => r.json())
    if (row.error) return alert(row.error)
    setEditId(null); load()
  }

  const del = async (id: number) => {
    if (!confirm('確定刪除該機構？')) return
    await fetch(`/api/referral-partners?id=${id}`, { method: 'DELETE' })
    load()
  }

  const toggle = async (id: number, current: boolean) => {
    await fetch('/api/referral-partners', { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ id, isActive: !current }) })
    load()
  }

  return (
    <div>
      <div className="mb-6">
        <h2 className="text-2xl font-bold text-gray-800">機構代碼管理</h2>
        <p className="text-sm text-gray-500 mt-1">統一機構代碼字典表 · 醫美中心 / 健康管理 / 聯繫我們均引用此表（前台填寫機構代碼溯源）</p>
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
        <div className="p-5 border-b border-gray-100 flex flex-wrap gap-3 bg-gray-50">
          <input className={`${inputCls} max-w-xs`} placeholder="機構名稱 *" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
          <input className={`${inputCls} max-w-[180px] font-mono`} placeholder="機構代碼 *" value={form.code} onChange={(e) => setForm({ ...form, code: e.target.value })} />
          <button onClick={add} className="inline-flex items-center justify-center gap-1 px-4 py-2 bg-[#A65A6A] text-white text-sm font-semibold rounded-lg hover:bg-[#8E4A59] shrink-0"><Plus className="w-4 h-4" />新增機構</button>
        </div>

        {loading ? (
          <div className="p-12 text-center text-gray-400 text-sm">加載中...</div>
        ) : rows.length === 0 ? (
          <div className="p-12 text-center text-gray-400 text-sm">
            <Network className="w-10 h-10 mx-auto mb-3 opacity-40" />
            暫無機構，請在上方新增
          </div>
        ) : (
          <table className="w-full text-sm">
            <thead className="bg-gray-50 border-b border-gray-100">
              <tr className="text-left text-gray-600">
                <th className="px-5 py-3 font-semibold">機構名稱</th><th className="px-5 py-3 font-semibold">機構代碼</th><th className="px-5 py-3 font-semibold">狀態</th><th className="px-5 py-3 font-semibold text-right">操作</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {rows.map((r) => editId === r.id ? (
                <tr key={r.id}><td colSpan={4} className="p-4 bg-rose-50/40">
                  <div className="flex flex-wrap items-center gap-3">
                    <input className={`${inputCls} max-w-xs`} value={edit.name || ''} onChange={(e) => setEdit({ ...edit, name: e.target.value })} />
                    <input className={`${inputCls} max-w-[180px] font-mono`} value={edit.code || ''} onChange={(e) => setEdit({ ...edit, code: e.target.value })} />
                    <button onClick={saveEdit} className="px-4 py-2 bg-[#A65A6A] text-white text-sm rounded-lg">保存</button>
                    <button onClick={() => setEditId(null)} className="px-4 py-2 bg-gray-100 text-gray-600 text-sm rounded-lg">取消</button>
                  </div>
                </td></tr>
              ) : (
                <tr key={r.id} className="hover:bg-gray-50">
                  <td className="px-5 py-3 font-medium text-gray-800">{r.name}</td>
                  <td className="px-5 py-3">{r.code ? <span className="font-mono text-xs bg-gray-100 text-gray-700 px-2 py-0.5 rounded">{r.code}</span> : '-'}</td>
                  <td className="px-5 py-3">
                    <button onClick={() => toggle(r.id, r.isActive)} className={`px-2.5 py-1 rounded-full text-xs font-medium transition-colors ${r.isActive ? 'bg-green-100 text-green-700 hover:bg-green-200' : 'bg-gray-200 text-gray-500 hover:bg-gray-300'}`}>{r.isActive ? '已啟用' : '已停用'}</button>
                  </td>
                  <td className="px-5 py-3 text-right space-x-2">
                    <button onClick={() => { setEditId(r.id); setEdit(r) }} className="p-1.5 text-[#A65A6A] hover:bg-rose-50 rounded"><Pencil className="w-4 h-4" /></button>
                    <button onClick={() => del(r.id)} className="p-1.5 text-red-500 hover:bg-red-50 rounded"><Trash2 className="w-4 h-4" /></button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  )
}
