'use client'

import { useEffect, useState } from 'react'
import ImageUploader from '@/components/ui/ImageUploader'
import { ChevronUp, ChevronDown } from 'lucide-react'

interface RelatedSite {
  id: number
  name: string
  nameEn: string | null
  domain: string
  url: string
  logoUrl: string | null
  description: string | null
  sortOrder: number
  isActive: boolean
}

const EMPTY_FORM = { name: '', nameEn: '', domain: '', url: '', logoUrl: '', description: '', sortOrder: 0 }

export default function RelatedSitesPage() {
  const [sites, setSites] = useState<RelatedSite[]>([])
  const [loading, setLoading] = useState(true)
  const [form, setForm] = useState({ ...EMPTY_FORM })
  const [saving, setSaving] = useState(false)

  const [editId, setEditId] = useState<number | null>(null)
  const [editForm, setEditForm] = useState<RelatedSite | null>(null)
  const [editSaving, setEditSaving] = useState(false)

  const load = () =>
    fetch('/api/related-sites?all=1')
      .then((r) => r.json())
      .then((d) => { setSites(d); setLoading(false) })

  useEffect(() => { load() }, [])

  const setF = (k: string, v: string | number | boolean) => setForm((f) => ({ ...f, [k]: v }))
  const setE = (k: string, v: string | number | boolean) => setEditForm((f) => f ? { ...f, [k]: v } : f)

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault()
    setSaving(true)
    try {
      const res = await fetch('/api/related-sites', {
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
    } catch {
      alert('网络错误，请重试')
    } finally {
      setSaving(false)
    }
  }

  const startEdit = (s: RelatedSite) => { setEditId(s.id); setEditForm({ ...s }) }

  const handleEditSave = async () => {
    if (!editForm) return
    setEditSaving(true)
    try {
      const res = await fetch(`/api/related-sites/${editForm.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(editForm),
      })
      if (!res.ok) {
        const errData = await res.json().catch(() => ({}))
        alert(errData.error || '保存失败，请重试')
      } else {
        setEditId(null); setEditForm(null); load()
      }
    } catch {
      alert('网络错误，请重试')
    } finally {
      setEditSaving(false)
    }
  }

  const handleDelete = async (id: number) => {
    if (!confirm('确定删除该网站链接？')) return
    try {
      const res = await fetch(`/api/related-sites/${id}`, { method: 'DELETE' })
      if (!res.ok) {
        const data = await res.json()
        alert('删除失败：' + (data.error || res.status))
      } else {
        load()
      }
    } catch {
      alert('删除失败，请重试')
    }
  }

  // 上移/下移：交换相邻 site 的 sortOrder
  const move = async (index: number, dir: -1 | 1) => {
    const target = index + dir
    if (target < 0 || target >= sites.length) return
    const a = sites[index]
    const b = sites[target]
    try {
      await fetch(`/api/related-sites/${a.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...a, sortOrder: b.sortOrder }),
      })
      await fetch(`/api/related-sites/${b.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...b, sortOrder: a.sortOrder }),
      })
      load()
    } catch { alert('排序失败，请重试') }
  }

  return (
    <div>
      <div className="mb-6">
        <h2 className="text-2xl font-bold text-gray-800">相关网站链接管理</h2>
        <p className="text-sm text-gray-500 mt-1">GBALS 项目矩阵 · 共 {sites.length} 个（可随时扩展新项目）</p>
      </div>

      <form onSubmit={handleAdd} className="bg-white rounded-xl shadow-sm border border-gray-100 p-5 mb-6">
        <h3 className="text-sm font-semibold text-gray-700 mb-4">添加相关网站</h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-medium text-gray-600 mb-1">名称 *</label>
            <input required value={form.name} onChange={(e) => setF('name', e.target.value)}
              className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-brand-navy"
              placeholder="立康臻選品" />
          </div>
          <div>
            <label className="block text-xs font-medium text-gray-600 mb-1">英文名称</label>
            <input value={form.nameEn} onChange={(e) => setF('nameEn', e.target.value)}
              className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-brand-navy"
              placeholder="LCONE Selection" />
          </div>
          <div>
            <label className="block text-xs font-medium text-gray-600 mb-1">域名</label>
            <input value={form.domain} onChange={(e) => setF('domain', e.target.value)}
              className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-brand-navy"
              placeholder="lcone.hk" />
          </div>
          <div>
            <label className="block text-xs font-medium text-gray-600 mb-1">链接地址 *</label>
            <input required value={form.url} onChange={(e) => setF('url', e.target.value)}
              className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-brand-navy"
              placeholder="https://www.lcone.hk" />
          </div>
          <div className="sm:col-span-2">
            <ImageUploader
              value={form.logoUrl}
              onChange={(url) => setF('logoUrl', url)}
              folder="sites"
              label="站点 Logo（可选，缺省显示名称首字母）"
              aspectRatio="1:1"
            />
          </div>
          <div className="sm:col-span-2">
            <label className="block text-xs font-medium text-gray-600 mb-1">一句话定位</label>
            <input value={form.description} onChange={(e) => setF('description', e.target.value)}
              className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-brand-navy"
              placeholder="港壹醫 B 端選品網 — 香港註冊處方藥與保健品目錄配對" />
          </div>
          <div>
            <label className="block text-xs font-medium text-gray-600 mb-1">排序权重（越小越靠前）</label>
            <input type="number" min={0} value={form.sortOrder}
              onChange={(e) => setF('sortOrder', parseInt(e.target.value) || 0)}
              className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-brand-navy" />
          </div>
        </div>
        <button type="submit" disabled={saving}
          className="mt-4 px-5 py-2 bg-brand-navy text-white text-sm font-semibold rounded-lg hover:bg-brand-navy-soft transition-colors disabled:opacity-60">
          {saving ? '添加中...' : '+ 添加'}
        </button>
      </form>

      <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
        {loading ? (
          <div className="text-center py-12 text-gray-400 text-sm">加载中...</div>
        ) : sites.length === 0 ? (
          <div className="text-center py-16 text-gray-400">
            <p className="text-4xl mb-3">🔗</p>
            <p className="text-sm">暂无相关网站，请在上方添加</p>
          </div>
        ) : (
          <div className="divide-y divide-gray-50">
            {sites.map((s, index) =>
              editId === s.id && editForm ? (
                <div key={s.id} className="p-5 bg-blue-50/40">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-4">
                    <div>
                      <label className="block text-xs font-medium text-gray-600 mb-1">名称 *</label>
                      <input required value={editForm.name} onChange={(e) => setE('name', e.target.value)}
                        className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-brand-navy" />
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-gray-600 mb-1">英文名称</label>
                      <input value={editForm.nameEn || ''} onChange={(e) => setE('nameEn', e.target.value)}
                        className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-brand-navy" />
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-gray-600 mb-1">域名</label>
                      <input value={editForm.domain} onChange={(e) => setE('domain', e.target.value)}
                        className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-brand-navy" />
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-gray-600 mb-1">链接地址 *</label>
                      <input required value={editForm.url} onChange={(e) => setE('url', e.target.value)}
                        className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-brand-navy" />
                    </div>
                    <div className="sm:col-span-2">
                      <ImageUploader
                        value={editForm.logoUrl || ''}
                        onChange={(url) => setE('logoUrl', url)}
                        folder="sites"
                        label="站点 Logo（可选，缺省显示名称首字母）"
                        aspectRatio="1:1"
                      />
                    </div>
                    <div className="sm:col-span-2">
                      <label className="block text-xs font-medium text-gray-600 mb-1">一句话定位</label>
                      <input value={editForm.description || ''} onChange={(e) => setE('description', e.target.value)}
                        className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-brand-navy" />
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-gray-600 mb-1">排序权重</label>
                      <input type="number" min={0} value={editForm.sortOrder}
                        onChange={(e) => setE('sortOrder', parseInt(e.target.value) || 0)}
                        className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-brand-navy" />
                    </div>
                    <div className="flex items-end">
                      <label className="flex items-center gap-2 text-sm text-gray-700 cursor-pointer">
                        <input type="checkbox" checked={editForm.isActive} onChange={(e) => setE('isActive', e.target.checked)} />
                        前台显示
                      </label>
                    </div>
                  </div>
                  <div className="flex gap-3">
                    <button onClick={handleEditSave} disabled={editSaving}
                      className="px-5 py-2 bg-brand-navy text-white text-sm font-semibold rounded-lg hover:bg-brand-navy-soft transition-colors disabled:opacity-60">
                      {editSaving ? '保存中...' : '保存'}
                    </button>
                    <button onClick={() => { setEditId(null); setEditForm(null) }}
                      className="px-5 py-2 bg-gray-100 text-gray-600 text-sm font-semibold rounded-lg hover:bg-gray-200 transition-colors">
                      取消
                    </button>
                  </div>
                </div>
              ) : (
                <div key={s.id} className="flex items-center gap-4 px-5 py-4 hover:bg-gray-50 transition-colors">
                  <div className="w-10 h-10 shrink-0 rounded-lg overflow-hidden bg-brand-navy flex items-center justify-center">
                    {s.logoUrl ? (
                      <img src={s.logoUrl} alt={s.name} className="w-full h-full object-contain" />
                    ) : (
                      <span className="text-white font-bold text-lg">{s.name.charAt(0)}</span>
                    )}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="font-medium text-gray-800 truncate">{s.name}</p>
                    <div className="flex items-center gap-2 mt-0.5">
                      <span className="text-xs text-brand-navy font-semibold">{s.domain}</span>
                      <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium ${s.isActive ? 'bg-green-50 text-green-700' : 'bg-gray-100 text-gray-500'}`}>
                        {s.isActive ? '显示中' : '已隐藏'}
                      </span>
                    </div>
                    {s.description && <p className="text-xs text-gray-500 truncate mt-0.5">{s.description}</p>}
                  </div>
                  <div className="flex flex-col items-center gap-0.5 shrink-0">
                    <button onClick={() => move(index, -1)} disabled={index === 0}
                      aria-label="上移" className="p-0.5 text-gray-400 hover:text-brand-navy disabled:opacity-30 disabled:cursor-not-allowed">
                      <ChevronUp className="w-4 h-4" />
                    </button>
                    <span className="text-xs text-gray-500 font-medium w-6 text-center">{index + 1}</span>
                    <button onClick={() => move(index, 1)} disabled={index === sites.length - 1}
                      aria-label="下移" className="p-0.5 text-gray-400 hover:text-brand-navy disabled:opacity-30 disabled:cursor-not-allowed">
                      <ChevronDown className="w-4 h-4" />
                    </button>
                  </div>
                  <div className="flex items-center gap-2 flex-shrink-0">
                    <button onClick={() => startEdit(s)}
                      className="px-3 py-1.5 text-xs font-medium text-brand-navy border border-brand-navy/20 rounded-lg hover:bg-brand-navy/5 transition-colors">
                      编辑
                    </button>
                    <button onClick={() => handleDelete(s.id)}
                      className="px-3 py-1.5 text-xs font-medium text-red-500 border border-red-200 rounded-lg hover:bg-red-50 transition-colors">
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
