'use client'

import { useEffect, useState } from 'react'

interface PairingItem {
  id: number
  topic: string
  subTopic: string | null
  drugBrand: string
  drugName: string
  regNo: string | null
  activeIngredient: string | null
  genericName: string | null
  dosage: string | null
  level: string
  risks: string | null
  supplementSpeed: string | null
  supplementIsdg: string | null
  sortOrder: number
  isActive: boolean
}

const EMPTY_FORM = {
  topic: '', subTopic: '', drugBrand: '', drugName: '', regNo: '',
  activeIngredient: '', genericName: '', dosage: '', level: 'POM',
  risks: '', supplementSpeed: '', supplementIsdg: '', sortOrder: 0,
}

export default function PairingsAdminPage() {
  const [items, setItems] = useState<PairingItem[]>([])
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [addForm, setAddForm] = useState({ ...EMPTY_FORM })
  const [editId, setEditId] = useState<number | null>(null)
  const [editForm, setEditForm] = useState<PairingItem | null>(null)
  const [editSaving, setEditSaving] = useState(false)

  const load = () =>
    fetch('/api/pairings')
      .then((r) => r.json())
      .then((d) => { setItems(d.items || []); setLoading(false) })

  useEffect(() => { load() }, [])

  const setAF = (k: string, v: string | number) => setAddForm((f) => ({ ...f, [k]: v }))

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!addForm.topic.trim() || !addForm.drugBrand.trim() || !addForm.drugName.trim()) {
      return alert('主题、处方药品牌名、香港注册产品名为必填项')
    }
    setSaving(true)
    try {
      const res = await fetch('/api/pairings', {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(addForm),
      })
      if (!res.ok) { const e = await res.json().catch(() => ({})); alert(e.error || '添加失败') }
      else { setAddForm({ ...EMPTY_FORM }); load() }
    } catch { alert('网络错误') }
    finally { setSaving(false) }
  }

  const handleEditSave = async () => {
    if (!editForm) return
    setEditSaving(true)
    try {
      const res = await fetch(`/api/pairings/${editForm.id}`, {
        method: 'PUT', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(editForm),
      })
      if (!res.ok) { const e = await res.json().catch(() => ({})); alert(e.error || '保存失败') }
      else { setEditId(null); setEditForm(null); load() }
    } catch { alert('网络错误') }
    finally { setEditSaving(false) }
  }

  const handleToggle = async (item: PairingItem) => {
    await fetch(`/api/pairings/${item.id}`, {
      method: 'PUT', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ ...item, isActive: !item.isActive }),
    })
    load()
  }

  const handleDelete = async (id: number) => {
    if (!confirm('确定删除（软删）？')) return
    await fetch(`/api/pairings/${id}`, { method: 'DELETE' })
    load()
  }

  const input = (v: string, onChange: (s: string) => void, ph?: string) => (
    <input value={v} onChange={(e) => onChange(e.target.value)} placeholder={ph}
      className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-brand-navy" />
  )

  return (
    <div>
      <div className="mb-6">
        <h2 className="text-2xl font-bold text-gray-800">处方药·保健品配对目录</h2>
        <p className="text-sm text-gray-500 mt-1">共 {items.length} 条配对记录（前台 /pairings 展示）</p>
      </div>

      {/* 新增表单 */}
      <form onSubmit={handleAdd} className="bg-white rounded-xl shadow-sm border border-gray-100 p-5 mb-6">
        <h3 className="text-sm font-semibold text-gray-700 mb-4">添加配对条目</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
          <div><label className="block text-xs text-gray-500 mb-1">主题 *</label>
            {input(addForm.topic, (v) => setAF('topic', v), '如：高血壓 / 心臟 / 血糖')}</div>
          <div><label className="block text-xs text-gray-500 mb-1">处方药品牌名 *</label>
            {input(addForm.drugBrand, (v) => setAF('drugBrand', v), '如：健壓樂')}</div>
          <div><label className="block text-xs text-gray-500 mb-1">香港注册产品名 *</label>
            {input(addForm.drugName, (v) => setAF('drugName', v), '如：NORVASC TAB 5MG')}</div>
          <div><label className="block text-xs text-gray-500 mb-1">内地通用名</label>
            {input(addForm.genericName, (v) => setAF('genericName', v), '如：氨氯地平')}</div>
          <div><label className="block text-xs text-gray-500 mb-1">香港注册编号</label>
            {input(addForm.regNo, (v) => setAF('regNo', v), '如：HK-33731')}</div>
          <div><label className="block text-xs text-gray-500 mb-1">活性成分</label>
            {input(addForm.activeIngredient, (v) => setAF('activeIngredient', v))}</div>
          <div><label className="block text-xs text-gray-500 mb-1">剂量/规格</label>
            {input(addForm.dosage, (v) => setAF('dosage', v), '如：5mg')}</div>
          <div><label className="block text-xs text-gray-500 mb-1">处方级别</label>
            {input(addForm.level, (v) => setAF('level', v), '如：POM')}</div>
          <div><label className="block text-xs text-gray-500 mb-1">配搭保健品（SpeedMalls）</label>
            {input(addForm.supplementSpeed, (v) => setAF('supplementSpeed', v))}</div>
          <div><label className="block text-xs text-gray-500 mb-1">配搭保健品（iSDG）</label>
            {input(addForm.supplementIsdg, (v) => setAF('supplementIsdg', v))}</div>
          <div><label className="block text-xs text-gray-500 mb-1">主要风险/禁忌</label>
            {input(addForm.risks, (v) => setAF('risks', v))}</div>
          <div><label className="block text-xs text-gray-500 mb-1">排序</label>
            <input type="number" min={0} value={addForm.sortOrder}
              onChange={(e) => setAF('sortOrder', parseInt(e.target.value) || 0)}
              className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-brand-navy" /></div>
        </div>
        <button type="submit" disabled={saving}
          className="px-4 py-2 bg-brand-navy text-white text-sm font-semibold rounded-lg hover:bg-brand-navy-soft transition-colors disabled:opacity-50">
          {saving ? '添加中...' : '+ 添加配对条目'}
        </button>
      </form>

      {/* 列表 */}
      {loading ? (
        <div className="text-center py-16 text-gray-400 text-sm">加载中...</div>
      ) : items.length === 0 ? (
        <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-12 text-center text-gray-400">
          <p className="text-4xl mb-3">💊</p><p className="text-sm">暂无配对数据</p>
        </div>
      ) : (
        <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm min-w-[900px]">
              <thead className="bg-gray-50 border-b border-gray-100">
                <tr>
                  <th className="text-left px-4 py-3 font-semibold text-gray-600">主题</th>
                  <th className="text-left px-4 py-3 font-semibold text-gray-600">处方药</th>
                  <th className="text-left px-4 py-3 font-semibold text-gray-600">保健品配对</th>
                  <th className="text-left px-4 py-3 font-semibold text-gray-600">状态</th>
                  <th className="text-right px-4 py-3 font-semibold text-gray-600">操作</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50">
                {items.map((item) =>
                  editId === item.id && editForm ? (
                    <tr key={item.id}>
                      <td colSpan={5} className="p-0">
                        <div className="p-5 bg-blue-50/40">
                          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                            <div><label className="block text-xs font-medium text-gray-600 mb-1">主题 *</label>
                              {input(editForm.topic, (v) => setEditForm({ ...editForm, topic: v }))}</div>
                            <div><label className="block text-xs font-medium text-gray-600 mb-1">处方药品牌名 *</label>
                              {input(editForm.drugBrand, (v) => setEditForm({ ...editForm, drugBrand: v }))}</div>
                            <div><label className="block text-xs font-medium text-gray-600 mb-1">香港注册产品名 *</label>
                              {input(editForm.drugName, (v) => setEditForm({ ...editForm, drugName: v }))}</div>
                            <div><label className="block text-xs font-medium text-gray-600 mb-1">内地通用名</label>
                              {input(editForm.genericName || '', (v) => setEditForm({ ...editForm, genericName: v }))}</div>
                            <div><label className="block text-xs font-medium text-gray-600 mb-1">香港注册编号</label>
                              {input(editForm.regNo || '', (v) => setEditForm({ ...editForm, regNo: v }))}</div>
                            <div><label className="block text-xs font-medium text-gray-600 mb-1">活性成分</label>
                              {input(editForm.activeIngredient || '', (v) => setEditForm({ ...editForm, activeIngredient: v }))}</div>
                            <div><label className="block text-xs font-medium text-gray-600 mb-1">剂量/规格</label>
                              {input(editForm.dosage || '', (v) => setEditForm({ ...editForm, dosage: v }))}</div>
                            <div><label className="block text-xs font-medium text-gray-600 mb-1">处方级别</label>
                              {input(editForm.level, (v) => setEditForm({ ...editForm, level: v }))}</div>
                            <div><label className="block text-xs font-medium text-gray-600 mb-1">配搭保健品（SpeedMalls）</label>
                              {input(editForm.supplementSpeed || '', (v) => setEditForm({ ...editForm, supplementSpeed: v }))}</div>
                            <div><label className="block text-xs font-medium text-gray-600 mb-1">配搭保健品（iSDG）</label>
                              {input(editForm.supplementIsdg || '', (v) => setEditForm({ ...editForm, supplementIsdg: v }))}</div>
                            <div><label className="block text-xs font-medium text-gray-600 mb-1">主要风险/禁忌</label>
                              {input(editForm.risks || '', (v) => setEditForm({ ...editForm, risks: v }))}</div>
                          </div>
                          <div className="flex gap-3">
                            <button onClick={handleEditSave} disabled={editSaving}
                              className="px-5 py-2 bg-brand-navy text-white text-sm font-semibold rounded-lg hover:bg-brand-navy-soft disabled:opacity-60">
                              {editSaving ? '保存中...' : '保存'}</button>
                            <button onClick={() => { setEditId(null); setEditForm(null) }}
                              className="px-5 py-2 bg-gray-100 text-gray-600 text-sm font-semibold rounded-lg hover:bg-gray-200">取消</button>
                          </div>
                        </div>
                      </td>
                    </tr>
                  ) : (
                    <tr key={item.id} className="hover:bg-gray-50 transition-colors">
                      <td className="px-4 py-3">
                        <span className="inline-flex px-2 py-0.5 rounded-full text-xs font-medium bg-brand-gold/15 text-brand-navy">{item.topic}</span>
                      </td>
                      <td className="px-4 py-3">
                        <p className="font-medium text-gray-800">{item.drugBrand}</p>
                        <p className="text-xs text-gray-400">{item.drugName}</p>
                      </td>
                      <td className="px-4 py-3 text-xs text-gray-500 max-w-xs truncate">
                        {[item.supplementSpeed, item.supplementIsdg].filter(Boolean).join(' / ') || '—'}
                      </td>
                      <td className="px-4 py-3">
                        <span className={`inline-flex px-2 py-0.5 rounded-full text-xs font-medium ${item.isActive ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-500'}`}>
                          {item.isActive ? '启用' : '禁用'}</span>
                      </td>
                      <td className="px-4 py-3 text-right">
                        <div className="flex items-center justify-end gap-2">
                          <button onClick={() => { setEditId(item.id); setEditForm({ ...item }) }} className="px-3 py-1.5 text-xs font-medium text-brand-navy border border-brand-navy/20 rounded-lg hover:bg-brand-navy/5">编辑</button>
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
        </div>
      )}
    </div>
  )
}
