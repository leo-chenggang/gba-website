'use client'

import { useEffect, useState } from 'react'
import ImageUploader from '@/components/ui/ImageUploader'
import { ChevronUp, ChevronDown } from 'lucide-react'

interface Banner {
  id: number
  title: string
  subtitle: string | null
  imageUrl: string | null
  linkUrl: string | null
  sortOrder: number
  isActive: boolean
}

const EMPTY_FORM = { title: '', subtitle: '', imageUrl: '', linkUrl: '', sortOrder: 0 }

export default function HomeManagePage() {
  const [banners, setBanners] = useState<Banner[]>([])
  const [loading, setLoading] = useState(true)
  const [form, setForm] = useState({ ...EMPTY_FORM })
  const [editingId, setEditingId] = useState<number | null>(null)
  const [saving, setSaving] = useState(false)

  const load = () =>
    fetch('/api/home')
      .then((r) => r.json())
      .then((d) => { setBanners(d); setLoading(false) })

  useEffect(() => { load() }, [])

  const setF = (k: string, v: string | number) => setForm((f) => ({ ...f, [k]: v }))

  // 新增 / 编辑共用提交
  const handleSubmit = async () => {
    if (!form.title.trim()) return alert('请输入标题')
    setSaving(true)
    try {
      if (editingId) {
        // 编辑：PUT 全字段（保留原 isActive，避免 PUT 默认 true 覆盖）
        const current = banners.find((b) => b.id === editingId)
        const res = await fetch(`/api/home/${editingId}`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ ...form, isActive: current?.isActive ?? true }),
        })
        if (!res.ok) { const err = await res.json(); alert(err.error || '保存失败'); return }
      } else {
        const res = await fetch('/api/home', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(form),
        })
        if (!res.ok) { const err = await res.json(); alert(err.error || '添加失败'); return }
      }
      setForm({ ...EMPTY_FORM }); setEditingId(null); load()
    } catch {
      alert('网络错误，请重试')
    } finally {
      setSaving(false)
    }
  }

  const startEdit = (b: Banner) => {
    setEditingId(b.id)
    setForm({ title: b.title, subtitle: b.subtitle || '', imageUrl: b.imageUrl || '', linkUrl: b.linkUrl || '', sortOrder: b.sortOrder })
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const cancelEdit = () => { setEditingId(null); setForm({ ...EMPTY_FORM }) }

  const handleToggle = async (b: Banner) => {
    try {
      await fetch(`/api/home/${b.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...b, isActive: !b.isActive }),
      })
      load()
    } catch { alert('操作失败，请重试') }
  }

  // 上移/下移：交换相邻 banner 的 sortOrder（列表按 sortOrder 排序）
  const move = async (index: number, dir: -1 | 1) => {
    const target = index + dir
    if (target < 0 || target >= banners.length) return
    const a = banners[index]
    const b = banners[target]
    try {
      await fetch(`/api/home/${a.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...a, sortOrder: b.sortOrder }),
      })
      await fetch(`/api/home/${b.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...b, sortOrder: a.sortOrder }),
      })
      load()
    } catch { alert('排序失败，请重试') }
  }

  const handleDelete = async (id: number) => {
    if (!confirm('确定删除该 Banner？')) return
    try { await fetch(`/api/home/${id}`, { method: 'DELETE' }); load() } catch { alert('删除失败，请重试') }
  }

  return (
    <div>
      <div className="mb-6">
        <h2 className="text-2xl font-bold text-gray-800">首页管理</h2>
        <p className="text-sm text-gray-500 mt-1">管理 Banner 图：多张自动并列显示，超出屏幕横向滚动（手机 1 张 / 平板 2 张 / 电脑 3 张）</p>
      </div>

      {/* 新增 / 编辑表单（共用） */}
      <div className={`bg-white rounded-xl shadow-sm border p-5 mb-6 ${editingId ? 'border-brand-navy/30 ring-1 ring-brand-navy/10' : 'border-gray-100'}`}>
        <h3 className="text-sm font-semibold text-gray-700 mb-4">
          {editingId ? `编辑 Banner #${editingId}` : '添加 Banner'}
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
          <div>
            <label className="block text-xs text-gray-500 mb-1">标题 *</label>
            <input value={form.title} onChange={(e) => setF('title', e.target.value)}
              placeholder="主标题"
              className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-brand-navy" />
          </div>
          <div>
            <label className="block text-xs text-gray-500 mb-1">副标题</label>
            <input value={form.subtitle} onChange={(e) => setF('subtitle', e.target.value)}
              placeholder="副标题（可选）"
              className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-brand-navy" />
          </div>
          <div>
            <ImageUploader value={form.imageUrl} onChange={(v) => setF('imageUrl', v)} folder="banners"
              label="Banner 图片" aspectRatio="16:9" />
          </div>
          <div>
            <label className="block text-xs text-gray-500 mb-1">链接 URL</label>
            <input value={form.linkUrl} onChange={(e) => setF('linkUrl', e.target.value)}
              placeholder="点击跳转链接（可选，如 /services）"
              className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-brand-navy" />
          </div>
          <div>
            <label className="block text-xs text-gray-500 mb-1">排序（越小越靠前，也可在列表用上下箭头调整）</label>
            <input type="number" value={form.sortOrder} onChange={(e) => setF('sortOrder', parseInt(e.target.value) || 0)}
              className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-brand-navy" />
          </div>
        </div>
        <div className="flex gap-3">
          <button onClick={handleSubmit} disabled={saving}
            className="px-4 py-2 bg-brand-navy text-white text-sm font-semibold rounded-lg hover:bg-brand-navy-soft transition-colors disabled:opacity-50">
            {saving ? '保存中...' : editingId ? '保存修改' : '+ 添加 Banner'}
          </button>
          {editingId && (
            <button onClick={cancelEdit}
              className="px-4 py-2 bg-gray-100 text-gray-600 text-sm font-semibold rounded-lg hover:bg-gray-200 transition-colors">
              取消编辑
            </button>
          )}
        </div>
      </div>

      {/* Banner 列表 */}
      {loading ? (
        <div className="text-center py-16 text-gray-400 text-sm">加载中...</div>
      ) : banners.length === 0 ? (
        <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-12 text-center text-gray-400">
          <p className="text-4xl mb-3">🖼️</p>
          <p className="text-sm">暂无 Banner，使用上方表单添加</p>
        </div>
      ) : (
        <div className="space-y-3">
          {banners.map((b, index) => (
            <div key={b.id}
              className={`bg-white rounded-xl shadow-sm border p-4 flex items-center gap-4 ${editingId === b.id ? 'border-brand-navy/40 ring-1 ring-brand-navy/10' : 'border-gray-100'}`}>
              {/* 排序序号 */}
              <div className="flex flex-col items-center gap-0.5 shrink-0">
                <button onClick={() => move(index, -1)} disabled={index === 0}
                  aria-label="上移" className="p-0.5 text-gray-400 hover:text-brand-navy disabled:opacity-30 disabled:cursor-not-allowed">
                  <ChevronUp className="w-4 h-4" />
                </button>
                <span className="text-xs text-gray-500 font-medium w-6 text-center">{index + 1}</span>
                <button onClick={() => move(index, 1)} disabled={index === banners.length - 1}
                  aria-label="下移" className="p-0.5 text-gray-400 hover:text-brand-navy disabled:opacity-30 disabled:cursor-not-allowed">
                  <ChevronDown className="w-4 h-4" />
                </button>
              </div>

              {/* 缩略图 */}
              <div className="w-32 h-20 bg-gray-50 rounded-lg overflow-hidden shrink-0 flex items-center justify-center">
                {b.imageUrl ? (
                  <img src={b.imageUrl} alt={b.title} className="max-w-full max-h-full object-contain" />
                ) : (
                  <span className="text-gray-400 text-xs">无图片</span>
                )}
              </div>

              {/* 标题 + 状态 */}
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 mb-1">
                  <span className="font-semibold text-gray-800 text-sm truncate">{b.title}</span>
                  <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium ${b.isActive ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-500'}`}>
                    {b.isActive ? '启用' : '禁用'}
                  </span>
                </div>
                {b.subtitle && <p className="text-xs text-gray-500 truncate mb-1">{b.subtitle}</p>}
                {b.linkUrl && <p className="text-xs text-brand-blue truncate">{b.linkUrl}</p>}
              </div>

              {/* 操作按钮 */}
              <div className="flex items-center gap-2 shrink-0">
                <button onClick={() => startEdit(b)}
                  className="px-3 py-1.5 text-xs rounded-lg border border-brand-navy/20 text-brand-navy hover:bg-brand-navy/5">
                  编辑
                </button>
                <button onClick={() => handleToggle(b)}
                  className="px-3 py-1.5 text-xs rounded-lg border border-gray-200 text-gray-600 hover:bg-gray-50">
                  {b.isActive ? '禁用' : '启用'}
                </button>
                <button onClick={() => handleDelete(b.id)}
                  className="px-3 py-1.5 text-xs rounded-lg bg-red-50 text-red-600 hover:bg-red-100">
                  删除
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
