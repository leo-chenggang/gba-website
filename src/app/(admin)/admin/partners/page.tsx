'use client'

import { useEffect, useState } from 'react'
import ImageUploader from '@/components/ui/ImageUploader'
import { normalizeUrl } from '@/lib/url'

interface Partner {
  id: string
  name: string
  logoUrl: string | null
  websiteUrl: string | null
  category: string | null
  sortOrder: number
  isActive: boolean
}

const EMPTY_FORM = { name: '', logoUrl: '', websiteUrl: '', category: '医疗机构', sortOrder: 0 }

export default function PartnersPage() {
  const [partners, setPartners] = useState<Partner[]>([])
  const [loading, setLoading]   = useState(true)
  const [form, setForm]         = useState({ ...EMPTY_FORM })
  const [saving, setSaving]     = useState(false)

  // 编辑态：null = 未编辑，string = 正在编辑的 id
  const [editId, setEditId]     = useState<string | null>(null)
  const [editForm, setEditForm] = useState<Partner | null>(null)
  const [editSaving, setEditSaving] = useState(false)

  const load = () =>
    fetch('/api/partners?all=1')
      .then((r) => r.json())
      .then((d) => { setPartners(d); setLoading(false) })

  useEffect(() => { load() }, [])

  const setF = (k: string, v: string | number) => setForm((f) => ({ ...f, [k]: v }))
  const setE = (k: string, v: string | number) => setEditForm((f) => f ? { ...f, [k]: v } : f)

  // 新增
  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault()
    setSaving(true)
    try {
      const res = await fetch('/api/partners', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      })
      if (!res.ok) {
        const errData = await res.json().catch(() => ({}))
        alert(errData.error || '添加失败，请重试')
      } else {
        setForm({ ...EMPTY_FORM })
        load()
      }
    } catch (err) {
      alert('网络错误，请重试')
    } finally {
      setSaving(false)
    }
  }

  // 开始编辑
  const startEdit = (p: Partner) => {
    setEditId(p.id)
    setEditForm({ ...p })
  }

  // 保存编辑
  const handleEditSave = async () => {
    if (!editForm) return
    setEditSaving(true)
    try {
      const res = await fetch(`/api/partners/${editForm.id}`, {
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

  // 删除
  const handleDelete = async (id: string) => {
    if (!confirm('确定删除该合作伙伴？')) return
    try {
      const res = await fetch(`/api/partners/${id}`, { method: 'DELETE' })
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

  const categoryLabel = (c: string | null) =>
    c === '医疗机构' ? '医疗机构' : c === '行业机构' ? '行业机构' : c ?? '—'

  return (
    <div>
      <div className="mb-6">
        <h2 className="text-2xl font-bold text-gray-800">合作伙伴管理</h2>
        <p className="text-sm text-gray-500 mt-1">共 {partners.length} 个合作伙伴</p>
      </div>

      {/* ── 新增表单 ── */}
      <form onSubmit={handleAdd} className="bg-white rounded-xl shadow-sm border border-gray-100 p-5 mb-6">
        <h3 className="text-sm font-semibold text-gray-700 mb-4">添加合作伙伴</h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-medium text-gray-600 mb-1">机构名称 *</label>
            <input required value={form.name} onChange={(e) => setF('name', e.target.value)}
              className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-brand-navy"
              placeholder="机构名称"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-gray-600 mb-1">官网链接</label>
            <input value={form.websiteUrl} onChange={(e) => setF('websiteUrl', e.target.value)}
              className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-brand-navy"
              placeholder="https://..."
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-gray-600 mb-1">分类</label>
            <select value={form.category} onChange={(e) => setF('category', e.target.value)}
              className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-brand-navy"
            >
              <option value="医疗机构">医疗机构</option>
              <option value="行业机构">行业机构</option>
            </select>
          </div>
          <div>
            <label className="block text-xs font-medium text-gray-600 mb-1">排序权重（越小越靠前）</label>
            <input type="number" min={0} value={form.sortOrder}
              onChange={(e) => setF('sortOrder', parseInt(e.target.value) || 0)}
              className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-brand-navy"
            />
          </div>
        </div>

        {/* Logo 上传 */}
        <div className="mt-4">
          <ImageUploader
            value={form.logoUrl}
            onChange={(url) => setF('logoUrl', url)}
            folder="partners"
            label="机构 Logo"
            aspectRatio="3:2"
          />
        </div>

        <button type="submit" disabled={saving}
          className="mt-4 px-5 py-2 bg-brand-navy text-white text-sm font-semibold rounded-lg hover:bg-brand-navy-soft transition-colors disabled:opacity-60"
        >
          {saving ? '添加中...' : '+ 添加'}
        </button>
      </form>

      {/* ── 列表 ── */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
        {loading ? (
          <div className="text-center py-12 text-gray-400 text-sm">加载中...</div>
        ) : partners.length === 0 ? (
          <div className="text-center py-16 text-gray-400">
            <p className="text-4xl mb-3">🤝</p>
            <p className="text-sm">暂无合作伙伴，请在上方添加</p>
          </div>
        ) : (
          <div className="divide-y divide-gray-50">
            {partners.map((p) =>
              editId === p.id && editForm ? (
                /* ── 行内编辑行 ── */
                <div key={p.id} className="p-5 bg-blue-50/40">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-4">
                    <div>
                      <label className="block text-xs font-medium text-gray-600 mb-1">机构名称 *</label>
                      <input required value={editForm.name}
                        onChange={(e) => setE('name', e.target.value)}
                        className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-brand-navy"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-gray-600 mb-1">官网链接</label>
                      <input value={editForm.websiteUrl || ''}
                        onChange={(e) => setE('websiteUrl', e.target.value)}
                        className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-brand-navy"
                        placeholder="https://..."
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-gray-600 mb-1">分类</label>
                      <select value={editForm.category || '医疗机构'}
                        onChange={(e) => setE('category', e.target.value)}
                        className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-brand-navy"
                      >
                        <option value="医疗机构">医疗机构</option>
                        <option value="行业机构">行业机构</option>
                      </select>
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-gray-600 mb-1">排序权重</label>
                      <input type="number" min={0} value={editForm.sortOrder}
                        onChange={(e) => setE('sortOrder', parseInt(e.target.value) || 0)}
                        className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-brand-navy"
                      />
                    </div>
                  </div>
                  <ImageUploader
                    value={editForm.logoUrl || ''}
                    onChange={(url) => setE('logoUrl', url)}
                    folder="partners"
                    label="机构 Logo"
                    aspectRatio="3:2"
                  />
                  <div className="flex gap-3 mt-4">
                    <button onClick={handleEditSave} disabled={editSaving}
                      className="px-5 py-2 bg-brand-navy text-white text-sm font-semibold rounded-lg hover:bg-brand-navy-soft transition-colors disabled:opacity-60"
                    >
                      {editSaving ? '保存中...' : '保存'}
                    </button>
                    <button onClick={() => { setEditId(null); setEditForm(null) }}
                      className="px-5 py-2 bg-gray-100 text-gray-600 text-sm font-semibold rounded-lg hover:bg-gray-200 transition-colors"
                    >
                      取消
                    </button>
                  </div>
                </div>
              ) : (
                /* ── 普通展示行 ── */
                <div key={p.id} className="flex items-center gap-4 px-5 py-4 hover:bg-gray-50 transition-colors">
                  {/* Logo 预览 */}
                  <div className="w-16 h-12 flex-shrink-0 rounded-lg border border-gray-100 bg-gray-50 flex items-center justify-center overflow-hidden">
                    {p.logoUrl ? (
                      <img src={p.logoUrl} alt={p.name} className="max-w-full max-h-full object-contain p-1" />
                    ) : (
                      <span className="text-2xl">🏢</span>
                    )}
                  </div>

                  {/* 信息 */}
                  <div className="flex-1 min-w-0">
                    <p className="font-medium text-gray-800 truncate">{p.name}</p>
                    <div className="flex items-center gap-2 mt-0.5">
                      <span className="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium bg-blue-50 text-blue-700">
                        {categoryLabel(p.category)}
                      </span>
                      {p.websiteUrl && (
                        <a href={normalizeUrl(p.websiteUrl)} target="_blank" rel="noreferrer"
                          className="text-xs text-brand-blue hover:underline truncate max-w-xs"
                        >
                          {p.websiteUrl}
                        </a>
                      )}
                    </div>
                  </div>

                  {/* 排序 */}
                  <div className="text-xs text-gray-400 w-10 text-center flex-shrink-0">
                    <span className="block text-gray-500 font-medium">{p.sortOrder}</span>
                    <span className="text-gray-400">排序</span>
                  </div>

                  {/* 操作 */}
                  <div className="flex items-center gap-2 flex-shrink-0">
                    <button onClick={() => startEdit(p)}
                      className="px-3 py-1.5 text-xs font-medium text-brand-navy border border-brand-navy/20 rounded-lg hover:bg-brand-navy/5 transition-colors"
                    >
                      编辑
                    </button>
                    <button
                      onClick={async () => {
                        await fetch(`/api/partners/${p.id}`, {
                          method: 'PUT', headers: { 'Content-Type': 'application/json' },
                          body: JSON.stringify({ isActive: !p.isActive }),
                        })
                        load()
                      }}
                      className={`px-3 py-1.5 text-xs font-medium border rounded-lg transition-colors ${
                        p.isActive ? 'text-gray-500 border-gray-200 hover:bg-gray-100' : 'text-emerald-600 border-emerald-200 hover:bg-emerald-50'
                      }`}
                    >
                      {p.isActive ? '禁用' : '启用'}
                    </button>
                    <button onClick={() => handleDelete(p.id)}
                      className="px-3 py-1.5 text-xs font-medium text-red-500 border border-red-200 rounded-lg hover:bg-red-50 transition-colors"
                    >
                      删除
                    </button>
                  </div>
                </div>
              )
            )}
          </div>
        )}
      </div>
    </div>
  )
}
