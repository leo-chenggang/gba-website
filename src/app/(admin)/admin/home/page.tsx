'use client'

import { useEffect, useState } from 'react'
import ImageUploader from '@/components/ui/ImageUploader'

interface Banner {
  id: number
  title: string
  subtitle: string | null
  imageUrl: string | null
  linkUrl: string | null
  sortOrder: number
  isActive: boolean
}

export default function HomeManagePage() {
  const [banners, setBanners] = useState<Banner[]>([])
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)

  // 新增表单
  const [title, setTitle] = useState('')
  const [subtitle, setSubtitle] = useState('')
  const [imageUrl, setImageUrl] = useState('')
  const [linkUrl, setLinkUrl] = useState('')
  const [sortOrder, setSortOrder] = useState(0)

  const load = () =>
    fetch('/api/home')
      .then((r) => r.json())
      .then((d) => { setBanners(d); setLoading(false) })

  useEffect(() => { load() }, [])

  const handleAdd = async () => {
    if (!title.trim()) return alert('请输入标题')
    setSaving(true)
    const res = await fetch('/api/home', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ title, subtitle, imageUrl, linkUrl, sortOrder }),
    })
    if (!res.ok) {
      const err = await res.json()
      alert(err.error || '添加失败')
    } else {
      setTitle(''); setSubtitle(''); setImageUrl(''); setLinkUrl(''); setSortOrder(0)
      load()
    }
    setSaving(false)
  }

  const handleToggle = async (b: Banner) => {
    try {
      await fetch(`/api/home/${b.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...b, isActive: !b.isActive }),
      })
      load()
    } catch (err) {
      alert('操作失败，请重试')
      console.error('Toggle banner failed:', err)
    }
  }

  const handleDelete = async (id: number) => {
    if (!confirm('确定删除该 Banner？')) return
    try {
      await fetch(`/api/home/${id}`, { method: 'DELETE' })
      load()
    } catch (err) {
      alert('删除失败，请重试')
      console.error('Delete banner failed:', err)
    }
  }

  return (
    <div>
      <div className="mb-6">
        <h2 className="text-2xl font-bold text-gray-800">首页管理</h2>
        <p className="text-sm text-gray-500 mt-1">管理 Banner 轮播图</p>
      </div>

      {/* 新增表单 */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-5 mb-6">
        <h3 className="text-sm font-semibold text-gray-700 mb-4">添加 Banner</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
          <div>
            <label className="block text-xs text-gray-500 mb-1">标题 *</label>
            <input
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="主标题"
              className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#0A2647]"
            />
          </div>
          <div>
            <label className="block text-xs text-gray-500 mb-1">副标题</label>
            <input
              value={subtitle}
              onChange={(e) => setSubtitle(e.target.value)}
              placeholder="副标题（可选）"
              className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#0A2647]"
            />
          </div>
          <div>
            <ImageUploader
              value={imageUrl}
              onChange={setImageUrl}
              folder="banners"
              label="Banner 图片"
              aspectRatio="16:9"
            />
          </div>
          <div>
            <label className="block text-xs text-gray-500 mb-1">链接 URL</label>
            <input
              value={linkUrl}
              onChange={(e) => setLinkUrl(e.target.value)}
              placeholder="点击 Banner 跳转的链接（可选，如 /services）"
              className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#0A2647]"
            />
          </div>
          <div>
            <label className="block text-xs text-gray-500 mb-1">排序</label>
            <input
              type="number"
              value={sortOrder}
              onChange={(e) => setSortOrder(parseInt(e.target.value) || 0)}
              className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#0A2647]"
            />
          </div>
        </div>
        <button
          onClick={handleAdd}
          disabled={saving}
          className="px-4 py-2 bg-[#0A2647] text-white text-sm font-semibold rounded-lg hover:bg-[#0d3060] transition-colors disabled:opacity-50"
        >
          {saving ? '添加中...' : '+ 添加 Banner'}
        </button>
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
          {banners.map((b) => (
            <div
              key={b.id}
              className="bg-white rounded-xl shadow-sm border border-gray-100 p-4 flex items-center gap-4"
            >
              <div className="w-32 h-20 bg-gray-50 rounded-lg overflow-hidden shrink-0 flex items-center justify-center">
                {b.imageUrl ? (
                  <img src={b.imageUrl} alt={b.title} className="max-w-full max-h-full object-contain" />
                ) : (
                  <span className="text-gray-400 text-xs">无图片</span>
                )}
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 mb-1">
                  <span className="font-semibold text-gray-800 text-sm truncate">{b.title}</span>
                  <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium ${
                    b.isActive ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-500'
                  }`}>
                    {b.isActive ? '启用' : '禁用'}
                  </span>
                </div>
                {b.subtitle && (
                  <p className="text-xs text-gray-500 truncate mb-1">{b.subtitle}</p>
                )}
                <p className="text-xs text-gray-400">排序: {b.sortOrder}</p>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <button
                  onClick={() => handleToggle(b)}
                  className="px-3 py-1.5 text-xs rounded-lg border border-gray-200 text-gray-600 hover:bg-gray-50"
                >
                  {b.isActive ? '禁用' : '启用'}
                </button>
                <button
                  onClick={() => handleDelete(b.id)}
                  className="px-3 py-1.5 text-xs rounded-lg bg-red-50 text-red-600 hover:bg-red-100"
                >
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