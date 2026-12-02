'use client'

import { useEffect, useState } from 'react'

interface DrugComparisonItem {
  id: number
  genericName: string
  genericNameEn: string | null
  cnBrandName: string
  cnPrice: string | null
  hkBrandName: string
  hkPrice: string | null
  category: string
  sortOrder: number
  isActive: boolean
}

const CATEGORIES = ['降压药', '降脂药', '降糖药', '呼吸系统', '其他']

const EMPTY_FORM = {
  genericName: '', genericNameEn: '', cnBrandName: '', cnPrice: '',
  hkBrandName: '', hkPrice: '', hkRegNo: '', activeIngredient: '', dosage: '', indication: '',
  category: '降压药', sortOrder: 0,
}

export default function DrugComparisonAdminPage() {
  const [items, setItems] = useState<DrugComparisonItem[]>([])
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [addForm, setAddForm] = useState({ ...EMPTY_FORM })
  const [editId, setEditId] = useState<number | null>(null)
  const [editForm, setEditForm] = useState<DrugComparisonItem | null>(null)
  const [editSaving, setEditSaving] = useState(false)

  const load = () =>
    fetch('/api/drug-comparison')
      .then(r => r.json())
      .then(d => { setItems(d.items || []); setLoading(false) })

  useEffect(() => { load() }, [])

  const setAF = (k: string, v: string | number) => setAddForm(f => ({ ...f, [k]: v }))

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!addForm.genericName.trim() || !addForm.cnBrandName.trim() || !addForm.hkBrandName.trim()) {
      return alert('化学通用名、内地商品名、香港商品名为必填项')
    }
    setSaving(true)
    try {
      const res = await fetch('/api/drug-comparison', {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(addForm),
      })
      if (!res.ok) { const e = await res.json().catch(() => ({})); alert(e.error || '添加失败') }
      else { setAddForm({ ...EMPTY_FORM }); load() }
    } catch { alert('网络错误') }
    finally { setSaving(false) }
  }

  const startEdit = (item: DrugComparisonItem) => { setEditId(item.id); setEditForm({ ...item }) }

  const handleEditSave = async () => {
    if (!editForm) return
    setEditSaving(true)
    try {
      const res = await fetch(`/api/drug-comparison/${editForm.id}`, {
        method: 'PUT', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(editForm),
      })
      if (!res.ok) { const e = await res.json().catch(() => ({})); alert(e.error || '保存失败') }
      else { setEditId(null); setEditForm(null); load() }
    } catch { alert('网络错误') }
    finally { setEditSaving(false) }
  }

  const handleToggle = async (item: DrugComparisonItem) => {
    try {
      await fetch(`/api/drug-comparison/${item.id}`, {
        method: 'PUT', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...item, isActive: !item.isActive }),
      })
      load()
    } catch { alert('操作失败') }
  }

  const handleDelete = async (id: number) => {
    if (!confirm('确定删除？')) return
    try {
      const res = await fetch(`/api/drug-comparison/${id}`, { method: 'DELETE' })
      if (!res.ok) { const d = await res.json(); alert('删除失败：' + (d.error || res.status)) }
      else load()
    } catch { alert('删除失败') }
  }

  return (
    <div>
      <div className="mb-6">
        <h2 className="text-2xl font-bold text-gray-800">内地与香港药品对照表</h2>
        <p className="text-sm text-gray-500 mt-1">共 {items.length} 条对照记录</p>
      </div>

      {/* 新增表单 */}
      <form onSubmit={handleAdd} className="bg-white rounded-xl shadow-sm border border-gray-100 p-5 mb-6">
        <h3 className="text-sm font-semibold text-gray-700 mb-4">添加对照条目</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
          <div>
            <label className="block text-xs text-gray-500 mb-1">化学通用名 *</label>
            <input value={addForm.genericName} onChange={e => setAF('genericName', e.target.value)}
              placeholder="如：苯磺酸氨氯地平"
              className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#0A2647]" />
          </div>
          <div>
            <label className="block text-xs text-gray-500 mb-1">英文通用名</label>
            <input value={addForm.genericNameEn} onChange={e => setAF('genericNameEn', e.target.value)}
              placeholder="如：Amlodipine Besylate"
              className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#0A2647]" />
          </div>
          <div>
            <label className="block text-xs text-gray-500 mb-1">内地商品名 *</label>
            <input value={addForm.cnBrandName} onChange={e => setAF('cnBrandName', e.target.value)}
              placeholder="如：络活喜"
              className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#0A2647]" />
          </div>
          <div>
            <label className="block text-xs text-gray-500 mb-1">内地参考价</label>
            <input value={addForm.cnPrice} onChange={e => setAF('cnPrice', e.target.value)}
              placeholder="如：28/5mg*7片"
              className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#0A2647]" />
          </div>
          <div>
            <label className="block text-xs text-gray-500 mb-1">香港商品名 *</label>
            <input value={addForm.hkBrandName} onChange={e => setAF('hkBrandName', e.target.value)}
              placeholder="如：Norvasc 健壓樂"
              className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#0A2647]" />
          </div>
          <div>
            <label className="block text-xs text-gray-500 mb-1">香港参考价</label>
            <input value={addForm.hkPrice} onChange={e => setAF('hkPrice', e.target.value)}
              placeholder="如：HK$255 (30片)"
              className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#0A2647]" />
          </div>
          <div>
            <label className="block text-xs text-gray-500 mb-1">香港注册编号</label>
            <input value={addForm.hkRegNo} onChange={e => setAF('hkRegNo', e.target.value)}
              placeholder="如：HK-33731"
              className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#0A2647]" />
          </div>
          <div>
            <label className="block text-xs text-gray-500 mb-1">活性成分（英文）</label>
            <input value={addForm.activeIngredient} onChange={e => setAF('activeIngredient', e.target.value)}
              placeholder="如：amlodipine (as besilate)"
              className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#0A2647]" />
          </div>
          <div>
            <label className="block text-xs text-gray-500 mb-1">剂量/规格</label>
            <input value={addForm.dosage} onChange={e => setAF('dosage', e.target.value)}
              placeholder="如：5mg"
              className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#0A2647]" />
          </div>
          <div>
            <label className="block text-xs text-gray-500 mb-1">适应症</label>
            <input value={addForm.indication} onChange={e => setAF('indication', e.target.value)}
              placeholder="如：高血压；慢性稳定型心绞痛"
              className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#0A2647]" />
          </div>
          <div>
            <label className="block text-xs text-gray-500 mb-1">分类 *</label>
            <select value={addForm.category} onChange={e => setAF('category', e.target.value)}
              className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#0A2647]">
              {CATEGORIES.map(c => <option key={c} value={c}>{c}</option>)}
            </select>
          </div>
          <div>
            <label className="block text-xs text-gray-500 mb-1">排序</label>
            <input type="number" min={0} value={addForm.sortOrder}
              onChange={e => setAF('sortOrder', parseInt(e.target.value) || 0)}
              className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#0A2647]" />
          </div>
        </div>
        <button type="submit" disabled={saving}
          className="px-4 py-2 bg-[#0A2647] text-white text-sm font-semibold rounded-lg hover:bg-[#0d3060] transition-colors disabled:opacity-50">
          {saving ? '添加中...' : '+ 添加对照条目'}
        </button>
      </form>

      {/* 列表 */}
      {loading ? (
        <div className="text-center py-16 text-gray-400 text-sm">加载中...</div>
      ) : items.length === 0 ? (
        <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-12 text-center text-gray-400">
          <p className="text-4xl mb-3">📋</p><p className="text-sm">暂无对照数据</p>
        </div>
      ) : (
        <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
          <table className="w-full text-sm">
            <thead className="bg-gray-50 border-b border-gray-100">
              <tr>
                <th className="text-left px-4 py-3 font-semibold text-gray-600">化学通用名</th>
                <th className="text-left px-4 py-3 font-semibold text-gray-600">内地商品名</th>
                <th className="text-left px-4 py-3 font-semibold text-gray-600">香港商品名</th>
                <th className="text-left px-4 py-3 font-semibold text-gray-600">分类</th>
                <th className="text-left px-4 py-3 font-semibold text-gray-600">状态</th>
                <th className="text-right px-4 py-3 font-semibold text-gray-600">操作</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {items.map(item =>
                editId === item.id && editForm ? (
                  <tr key={item.id}>
                    <td colSpan={6} className="p-0">
                      <div className="p-5 bg-blue-50/40">
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                          <div><label className="block text-xs font-medium text-gray-600 mb-1">化学通用名 *</label>
                            <input value={editForm.genericName} onChange={e => setEditForm({ ...editForm, genericName: e.target.value })}
                              className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#0A2647]" /></div>
                          <div><label className="block text-xs font-medium text-gray-600 mb-1">英文通用名</label>
                            <input value={editForm.genericNameEn || ''} onChange={e => setEditForm({ ...editForm, genericNameEn: e.target.value })}
                              className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#0A2647]" /></div>
                          <div><label className="block text-xs font-medium text-gray-600 mb-1">内地商品名</label>
                            <input value={editForm.cnBrandName} onChange={e => setEditForm({ ...editForm, cnBrandName: e.target.value })}
                              className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#0A2647]" /></div>
                          <div><label className="block text-xs font-medium text-gray-600 mb-1">内地参考价</label>
                            <input value={editForm.cnPrice || ''} onChange={e => setEditForm({ ...editForm, cnPrice: e.target.value })}
                              className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#0A2647]" /></div>
                          <div><label className="block text-xs font-medium text-gray-600 mb-1">香港商品名</label>
                            <input value={editForm.hkBrandName} onChange={e => setEditForm({ ...editForm, hkBrandName: e.target.value })}
                              className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#0A2647]" /></div>
                          <div><label className="block text-xs font-medium text-gray-600 mb-1">香港参考价</label>
                            <input value={editForm.hkPrice || ''} onChange={e => setEditForm({ ...editForm, hkPrice: e.target.value })}
                              className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#0A2647]" /></div>
                          <div><label className="block text-xs font-medium text-gray-600 mb-1">香港注册编号</label>
                            <input value={editForm.hkRegNo || ''} onChange={e => setEditForm({ ...editForm, hkRegNo: e.target.value })}
                              className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#0A2647]" /></div>
                          <div><label className="block text-xs font-medium text-gray-600 mb-1">活性成分</label>
                            <input value={editForm.activeIngredient || ''} onChange={e => setEditForm({ ...editForm, activeIngredient: e.target.value })}
                              className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#0A2647]" /></div>
                          <div><label className="block text-xs font-medium text-gray-600 mb-1">剂量/规格</label>
                            <input value={editForm.dosage || ''} onChange={e => setEditForm({ ...editForm, dosage: e.target.value })}
                              className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#0A2647]" /></div>
                          <div><label className="block text-xs font-medium text-gray-600 mb-1">适应症</label>
                            <input value={editForm.indication || ''} onChange={e => setEditForm({ ...editForm, indication: e.target.value })}
                              className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#0A2647]" /></div>
                          <div><label className="block text-xs font-medium text-gray-600 mb-1">分类</label>
                            <select value={editForm.category} onChange={e => setEditForm({ ...editForm, category: e.target.value })}
                              className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#0A2647]">
                              {CATEGORIES.map(c => <option key={c} value={c}>{c}</option>)}</select></div>
                          <div><label className="block text-xs font-medium text-gray-600 mb-1">排序</label>
                            <input type="number" min={0} value={editForm.sortOrder}
                              onChange={e => setEditForm({ ...editForm, sortOrder: parseInt(e.target.value) || 0 })}
                              className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#0A2647]" /></div>
                        </div>
                        <div className="flex gap-3">
                          <button onClick={handleEditSave} disabled={editSaving}
                            className="px-5 py-2 bg-[#0A2647] text-white text-sm font-semibold rounded-lg hover:bg-[#0d3060] disabled:opacity-60">
                            {editSaving ? '保存中...' : '保存'}</button>
                          <button onClick={() => { setEditId(null); setEditForm(null) }}
                            className="px-5 py-2 bg-gray-100 text-gray-600 text-sm font-semibold rounded-lg hover:bg-gray-200">取消</button>
                        </div>
                      </div>
                    </td>
                  </tr>
                ) : (
                  <tr key={item.id} className="hover:bg-gray-50 transition-colors">
                    <td className="px-4 py-3 font-medium text-gray-800">{item.genericName}</td>
                    <td className="px-4 py-3">{item.cnBrandName}</td>
                    <td className="px-4 py-3">{item.hkBrandName}</td>
                    <td className="px-4 py-3">
                      <span className="inline-flex px-2 py-0.5 rounded-full text-xs font-medium bg-blue-50 text-blue-700">{item.category}</span>
                    </td>
                    <td className="px-4 py-3">
                      <span className={`inline-flex px-2 py-0.5 rounded-full text-xs font-medium ${item.isActive ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-500'}`}>
                        {item.isActive ? '启用' : '禁用'}</span>
                    </td>
                    <td className="px-4 py-3 text-right">
                      <div className="flex items-center justify-end gap-2">
                        <button onClick={() => startEdit(item)} className="px-3 py-1.5 text-xs font-medium text-[#0A2647] border border-[#0A2647]/20 rounded-lg hover:bg-[#0A2647]/5">编辑</button>
                        <button onClick={() => handleToggle(item)} className="px-3 py-1.5 text-xs font-medium text-gray-500 border border-gray-200 rounded-lg hover:bg-gray-100">{item.isActive ? '禁用' : '启用'}</button>
                        <button onClick={() => handleDelete(item.id)} className="px-3 py-1.5 text-xs font-medium text-red-500 border border-red-200 rounded-lg hover:bg-red-50">删除</button>
                      </div>
                    </td>
                  </tr>
                )
              )}
            </tbody>
          </table>
        </div>
      )}
    </div>
  )
}
