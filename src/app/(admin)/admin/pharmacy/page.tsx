'use client'

import { useEffect, useState } from 'react'
import ImageUploader from '@/components/ui/ImageUploader'

interface DrugProduct {
  id: number
  name: string
  nameEn: string | null
  category: string
  description: string | null
  imageUrl: string | null
  isActive: boolean
  sortOrder: number
}

const CATEGORIES = ['处方药', '非处方药', '保健品', '医疗器械']

const EMPTY_FORM = { name: '', nameEn: '', category: '处方药', description: '', imageUrl: '', sortOrder: 0 }

export default function PharmacyManagePage() {
  const [products, setProducts] = useState<DrugProduct[]>([])
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)

  // 新增表单
  const [addForm, setAddForm] = useState({ ...EMPTY_FORM })

  // 行内编辑
  const [editId, setEditId] = useState<number | null>(null)
  const [editForm, setEditForm] = useState<DrugProduct | null>(null)
  const [editSaving, setEditSaving] = useState(false)

  const load = () =>
    fetch('/api/pharmacy')
      .then((r) => r.json())
      .then((d) => { setProducts(d); setLoading(false) })

  useEffect(() => { load() }, [])

  const setAF = (k: string, v: string | number) => setAddForm((f) => ({ ...f, [k]: v }))

  // 新增
  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!addForm.name.trim()) return alert('请输入药品名称')
    setSaving(true)
    try {
      const res = await fetch('/api/pharmacy', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(addForm),
      })
      if (!res.ok) {
        const errData = await res.json().catch(() => ({}))
        alert(errData.error || '添加失败，请重试')
      } else {
        setAddForm({ ...EMPTY_FORM })
        load()
      }
    } catch (err) {
      alert('网络错误，请重试')
    } finally {
      setSaving(false)
    }
  }

  // 开始行内编辑
  const startEdit = (p: DrugProduct) => {
    setEditId(p.id)
    setEditForm({ ...p })
  }

  // 保存行内编辑
  const handleEditSave = async () => {
    if (!editForm) return
    setEditSaving(true)
    try {
      const res = await fetch(`/api/pharmacy/${editForm.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(editForm),
      })
      if (!res.ok) {
        const errData = await res.json().catch(() => ({}))
        alert(errData.error || '保存失败，请重试')
      } else {
        setEditId(null)
        setEditForm(null)
        load()
      }
    } catch (err) {
      alert('网络错误，请重试')
    } finally {
      setEditSaving(false)
    }
  }

  const handleToggle = async (p: DrugProduct) => {
    try {
      await fetch(`/api/pharmacy/${p.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...p, isActive: !p.isActive }),
      })
      load()
    } catch (err) {
      alert('操作失败，请重试')
    }
  }

  const handleDelete = async (id: number) => {
    if (!confirm('确定删除该药品？')) return
    try {
      const res = await fetch(`/api/pharmacy/${id}`, { method: 'DELETE' })
      if (!res.ok) {
        const data = await res.json()
        alert('删除失败：' + (data.error || res.status))
      } else {
        load()
      }
    } catch (err) {
      alert('删除失败，请重试')
    }
  }

  return (
    <div>
      <div className="mb-6">
        <h2 className="text-2xl font-bold text-gray-800">药品中心</h2>
        <p className="text-sm text-gray-500 mt-1">共 {products.length} 种药品</p>
      </div>

      {/* 新增表单（始终在顶部） */}
      <form onSubmit={handleAdd} className="bg-white rounded-xl shadow-sm border border-gray-100 p-5 mb-6">
        <h3 className="text-sm font-semibold text-gray-700 mb-4">添加药品</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
          <div>
            <label className="block text-xs text-gray-500 mb-1">名称 *</label>
            <input
              value={addForm.name}
              onChange={(e) => setAF('name', e.target.value)}
              placeholder="药品中文名称"
              className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-brand-navy"
            />
          </div>
          <div>
            <label className="block text-xs text-gray-500 mb-1">英文名称</label>
            <input
              value={addForm.nameEn}
              onChange={(e) => setAF('nameEn', e.target.value)}
              placeholder="English name (optional)"
              className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-brand-navy"
            />
          </div>
          <div>
            <label className="block text-xs text-gray-500 mb-1">分类 *</label>
            <select
              value={addForm.category}
              onChange={(e) => setAF('category', e.target.value)}
              className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-brand-navy"
            >
              {CATEGORIES.map((c) => (<option key={c} value={c}>{c}</option>))}
            </select>
          </div>
          <div>
            <label className="block text-xs text-gray-500 mb-1">排序</label>
            <input
              type="number" min={0} value={addForm.sortOrder}
              onChange={(e) => setAF('sortOrder', parseInt(e.target.value) || 0)}
              className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-brand-navy"
            />
          </div>
          <div className="md:col-span-2">
            <label className="block text-xs text-gray-500 mb-1">描述</label>
            <textarea
              value={addForm.description}
              onChange={(e) => setAF('description', e.target.value)}
              rows={2}
              className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-brand-navy resize-y"
            />
          </div>
          <div className="md:col-span-2">
            <ImageUploader value={addForm.imageUrl} onChange={(url) => setAF('imageUrl', url)} folder="pharmacy" label="药品图片" aspectRatio="1:1" />
          </div>
        </div>
        <button type="submit" disabled={saving}
          className="px-4 py-2 bg-brand-navy text-white text-sm font-semibold rounded-lg hover:bg-brand-navy-soft transition-colors disabled:opacity-50"
        >
          {saving ? '添加中...' : '+ 添加药品'}
        </button>
      </form>

      {/* 药品列表（行内编辑） */}
      {loading ? (
        <div className="text-center py-16 text-gray-400 text-sm">加载中...</div>
      ) : products.length === 0 ? (
        <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-12 text-center text-gray-400">
          <p className="text-4xl mb-3">💊</p>
          <p className="text-sm">暂无药品，使用上方表单添加</p>
        </div>
      ) : (
        <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
          <table className="w-full text-sm">
            <thead className="bg-gray-50 border-b border-gray-100">
              <tr>
                <th className="text-left px-5 py-3 font-semibold text-gray-600 w-16">图片</th>
                <th className="text-left px-5 py-3 font-semibold text-gray-600">名称</th>
                <th className="text-left px-5 py-3 font-semibold text-gray-600">分类</th>
                <th className="text-left px-5 py-3 font-semibold text-gray-600">状态</th>
                <th className="text-left px-5 py-3 font-semibold text-gray-600">排序</th>
                <th className="text-right px-5 py-3 font-semibold text-gray-600">操作</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {products.map((p) =>
                editId === p.id && editForm ? (
                  /* 行内编辑行 */
                  <tr key={p.id}>
                    <td colSpan={6} className="p-0">
                      <div className="p-5 bg-blue-50/40">
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                          <div>
                            <label className="block text-xs font-medium text-gray-600 mb-1">名称 *</label>
                            <input required value={editForm.name}
                              onChange={(e) => setEditForm({ ...editForm, name: e.target.value })}
                              className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-brand-navy"
                            />
                          </div>
                          <div>
                            <label className="block text-xs font-medium text-gray-600 mb-1">英文名称</label>
                            <input value={editForm.nameEn || ''}
                              onChange={(e) => setEditForm({ ...editForm, nameEn: e.target.value })}
                              className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-brand-navy"
                            />
                          </div>
                          <div>
                            <label className="block text-xs font-medium text-gray-600 mb-1">分类</label>
                            <select value={editForm.category}
                              onChange={(e) => setEditForm({ ...editForm, category: e.target.value })}
                              className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-brand-navy"
                            >
                              {CATEGORIES.map((c) => (<option key={c} value={c}>{c}</option>))}
                            </select>
                          </div>
                          <div>
                            <label className="block text-xs font-medium text-gray-600 mb-1">排序</label>
                            <input type="number" min={0} value={editForm.sortOrder}
                              onChange={(e) => setEditForm({ ...editForm, sortOrder: parseInt(e.target.value) || 0 })}
                              className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-brand-navy"
                            />
                          </div>
                          <div className="md:col-span-2">
                            <label className="block text-xs font-medium text-gray-600 mb-1">描述</label>
                            <textarea value={editForm.description || ''}
                              onChange={(e) => setEditForm({ ...editForm, description: e.target.value })}
                              rows={2}
                              className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-brand-navy resize-y"
                            />
                          </div>
                          <div className="md:col-span-2">
                            <ImageUploader value={editForm.imageUrl || ''}
                              onChange={(url) => setEditForm({ ...editForm, imageUrl: url })}
                              folder="pharmacy" label="药品图片" aspectRatio="1:1"
                            />
                          </div>
                        </div>
                        <div className="flex gap-3">
                          <button onClick={handleEditSave} disabled={editSaving}
                            className="px-5 py-2 bg-brand-navy text-white text-sm font-semibold rounded-lg hover:bg-brand-navy-soft disabled:opacity-60"
                          >
                            {editSaving ? '保存中...' : '保存'}
                          </button>
                          <button onClick={() => { setEditId(null); setEditForm(null) }}
                            className="px-5 py-2 bg-gray-100 text-gray-600 text-sm font-semibold rounded-lg hover:bg-gray-200"
                          >
                            取消
                          </button>
                        </div>
                      </div>
                    </td>
                  </tr>
                ) : (
                  /* 普通展示行 */
                  <tr key={p.id} className="hover:bg-gray-50 transition-colors">
                    <td className="px-5 py-3">
                      <div className="w-10 h-10 bg-gray-50 rounded-lg overflow-hidden flex items-center justify-center">
                        {p.imageUrl ? (
                          <img src={p.imageUrl} alt={p.name} className="max-w-full max-h-full object-contain" />
                        ) : (
                          <span className="text-gray-400 text-xs">💊</span>
                        )}
                      </div>
                    </td>
                    <td className="px-5 py-3">
                      <span className="font-medium text-gray-800">{p.name}</span>
                      {p.nameEn && <p className="text-xs text-gray-400">{p.nameEn}</p>}
                    </td>
                    <td className="px-5 py-3">
                      <span className="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium bg-blue-50 text-blue-700">
                        {p.category}
                      </span>
                    </td>
                    <td className="px-5 py-3">
                      <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium ${p.isActive ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-500'}`}>
                        {p.isActive ? '启用' : '禁用'}
                      </span>
                    </td>
                    <td className="px-5 py-3 text-gray-500">{p.sortOrder}</td>
                    <td className="px-5 py-3 text-right">
                      <div className="flex items-center justify-end gap-2">
                        <button onClick={() => startEdit(p)}
                          className="px-3 py-1.5 text-xs font-medium text-brand-navy border border-brand-navy/20 rounded-lg hover:bg-brand-navy/5"
                        >
                          编辑
                        </button>
                        <button onClick={() => handleToggle(p)}
                          className="px-3 py-1.5 text-xs font-medium text-gray-500 border border-gray-200 rounded-lg hover:bg-gray-100"
                        >
                          {p.isActive ? '禁用' : '启用'}
                        </button>
                        <button onClick={() => handleDelete(p.id)}
                          className="px-3 py-1.5 text-xs font-medium text-red-500 border border-red-200 rounded-lg hover:bg-red-50"
                        >
                          删除
                        </button>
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
