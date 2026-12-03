'use client'

import { useEffect, useState } from 'react'
import { useRouter, useParams } from 'next/navigation'
import ImageUploader from '@/components/ui/ImageUploader'
import RichTextEditor from '@/components/ui/RichTextEditor'

interface Article {
  id: number
  title: string
  titleEn: string | null
  slug: string
  summary: string | null
  summaryEn: string | null
  content: string
  contentEn: string | null
  coverImageUrl: string | null
  category: string
  published: boolean
}

export default function EditNewsPage() {
  const router = useRouter()
  const { id } = useParams<{ id: string }>()
  const [loading, setLoading]   = useState(true)
  const [saving, setSaving]     = useState(false)
  const [deleting, setDeleting] = useState(false)
  const [form, setForm]         = useState<Article | null>(null)
  const [error, setError]       = useState<string | null>(null)

  useEffect(() => {
    fetch(`/api/news/${id}`)
      .then(async (r) => {
        if (!r.ok) throw new Error(`HTTP ${r.status}`)
        return r.json()
      })
      .then((data) => { setForm(data); setLoading(false) })
      .catch((err) => { setError(String(err)); setLoading(false) })
  }, [id])

  const set = (k: string, v: string | boolean) =>
    setForm((f) => f ? { ...f, [k]: v } : f)

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault()
    setSaving(true)
    try {
      const res = await fetch(`/api/news/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      })
      if (res.ok) {
        router.push('/admin/news')
      } else {
        const data = await res.json()
        alert('保存失败：' + (data.error || res.status))
        setSaving(false)
      }
    } catch (err) {
      alert('保存失败：' + String(err))
      setSaving(false)
    }
  }

  const handleDelete = async () => {
    if (!confirm('确定要删除这篇文章吗？')) return
    setDeleting(true)
    try {
      const res = await fetch(`/api/news/${id}`, { method: 'DELETE' })
      if (res.ok) {
        router.push('/admin/news')
      } else {
        const data = await res.json()
        alert('删除失败：' + (data.error || res.status))
        setDeleting(false)
      }
    } catch (err) {
      alert('删除失败：' + String(err))
      setDeleting(false)
    }
  }

  if (loading) return <div className="flex items-center justify-center h-64 text-gray-400">加载中...</div>
  if (error)   return <div className="flex items-center justify-center h-64 text-red-400">加载失败：{error}</div>
  if (!form)   return <div className="flex items-center justify-center h-64 text-gray-400">文章不存在</div>

  return (
    <div className="max-w-2xl">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h2 className="text-2xl font-bold text-gray-800">编辑新闻</h2>
          <p className="text-sm text-gray-500 mt-1 max-w-sm truncate">{form.title}</p>
        </div>
        <button onClick={handleDelete} disabled={deleting}
          className="px-4 py-2 bg-red-50 text-red-600 text-sm font-semibold rounded-lg hover:bg-red-100 transition-colors disabled:opacity-60"
        >
          {deleting ? '删除中...' : '🗑 删除'}
        </button>
      </div>

      <form onSubmit={handleSave} className="bg-white rounded-xl shadow-sm border border-gray-100 p-6 space-y-5">

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">标题 *</label>
          <input required value={form.title}
            onChange={(e) => set('title', e.target.value)}
            className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#0A2647]"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">英文标题</label>
          <input value={form.titleEn || ''}
            onChange={(e) => set('titleEn', e.target.value)}
            className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#0A2647]"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">分类</label>
          <select value={form.category}
            onChange={(e) => set('category', e.target.value)}
            className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#0A2647]"
          >
            <option value="公司新闻">公司新闻</option>
            <option value="行业动态">行业动态</option>
            <option value="政策法规">政策法规</option>
            <option value="健康资讯">健康资讯</option>
          </select>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">摘要</label>
          <textarea value={form.summary || ''}
            onChange={(e) => set('summary', e.target.value)}
            rows={2}
            className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#0A2647] resize-none"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">英文摘要（English Summary）</label>
          <textarea value={form.summaryEn || ''}
            onChange={(e) => set('summaryEn', e.target.value)}
            rows={2}
            className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#0A2647] resize-none"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">正文内容 *</label>
          <RichTextEditor
            value={form.content}
            onChange={(html) => set('content', html)}
            placeholder="请输入新闻正文..."
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">英文正文（English Content）</label>
          <RichTextEditor
            value={form.contentEn || ''}
            onChange={(html) => set('contentEn', html)}
            placeholder="Enter English content (optional)..."
          />
        </div>

        <ImageUploader
          value={form.coverImageUrl || ''}
          onChange={(url) => set('coverImageUrl', url)}
          folder="news"
          label="封面图片"
          aspectRatio="16:9"
        />

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Slug（URL标识）</label>
          <input value={form.slug}
            onChange={(e) => set('slug', e.target.value)}
            className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#0A2647] font-mono"
          />
          <p className="text-xs text-gray-400 mt-1">用于前台 URL，修改请谨慎</p>
        </div>

        <div className="flex items-center gap-3 py-1">
          <input type="checkbox" id="published" checked={form.published}
            onChange={(e) => set('published', e.target.checked)}
            className="w-4 h-4 accent-[#0A2647]"
          />
          <label htmlFor="published" className="text-sm font-medium text-gray-700">
            已发布（取消勾选则改为草稿）
          </label>
        </div>

        <div className="flex gap-3 pt-2">
          <button type="submit" disabled={saving}
            className="px-6 py-2 bg-[#0A2647] text-white text-sm font-semibold rounded-lg hover:bg-[#0d3060] transition-colors disabled:opacity-60"
          >
            {saving ? '保存中...' : '保存修改'}
          </button>
          <button type="button" onClick={() => router.back()}
            className="px-6 py-2 bg-gray-100 text-gray-600 text-sm font-semibold rounded-lg hover:bg-gray-200 transition-colors"
          >
            取消
          </button>
        </div>
      </form>
    </div>
  )
}
