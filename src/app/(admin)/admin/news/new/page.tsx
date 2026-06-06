'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import ImageUploader from '@/components/ui/ImageUploader'

function generateSlug(title: string) {
  const ts = Date.now()
  const clean = title.trim()
    .replace(/[^\w\u4e00-\u9fff-]/g, '')  // 保留中英文
    .replace(/\s+/g, '-')
    .slice(0, 40)
  const ascii = clean.replace(/[^\w-]/g, '').replace(/-+/g, '-').replace(/^-|-$/g, '')
  const base = ascii || 'article'
  return `${base}-${ts}`
}

export default function NewNewsPage() {
  const router = useRouter()
  const [saving, setSaving] = useState(false)
  const [form, setForm] = useState({
    title:         '',
    titleEn:       '',
    summary:       '',
    content:       '',
    coverImageUrl: '',
    category:      '公司新闻',
    published:     true,
  })

  const set = (k: string, v: string | boolean) =>
    setForm((f) => ({ ...f, [k]: v }))

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault()
    setSaving(true)
    try {
      const res = await fetch('/api/news', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...form, slug: generateSlug(form.title) }),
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

  return (
    <div className="max-w-2xl">
      <div className="mb-6">
        <h2 className="text-2xl font-bold text-gray-800">发布新闻</h2>
        <p className="text-sm text-gray-500 mt-1">创建一篇新的新闻文章</p>
      </div>

      <form onSubmit={handleSave} className="bg-white rounded-xl shadow-sm border border-gray-100 p-6 space-y-5">

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">标题 *</label>
          <input required value={form.title}
            onChange={(e) => set('title', e.target.value)}
            className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#0A2647]"
            placeholder="请输入新闻标题"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">英文标题</label>
          <input value={form.titleEn}
            onChange={(e) => set('titleEn', e.target.value)}
            className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#0A2647]"
            placeholder="English title (optional)"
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
          <textarea value={form.summary}
            onChange={(e) => set('summary', e.target.value)}
            rows={2}
            className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#0A2647] resize-none"
            placeholder="简短描述，显示在列表页（可选）"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">正文内容 *</label>
          <textarea required value={form.content}
            onChange={(e) => set('content', e.target.value)}
            rows={10}
            className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#0A2647] resize-y"
            placeholder="请输入新闻正文..."
          />
        </div>

        <ImageUploader
          value={form.coverImageUrl}
          onChange={(url) => set('coverImageUrl', url)}
          folder="news"
          label="封面图片"
          aspectRatio="16:9"
        />

        <div className="flex items-center gap-3 py-1">
          <input type="checkbox" id="published" checked={form.published}
            onChange={(e) => set('published', e.target.checked)}
            className="w-4 h-4 accent-[#0A2647]"
          />
          <label htmlFor="published" className="text-sm font-medium text-gray-700">
            立即发布（取消勾选则保存为草稿）
          </label>
        </div>

        <div className="flex gap-3 pt-2">
          <button type="submit" disabled={saving}
            className="px-6 py-2 bg-[#0A2647] text-white text-sm font-semibold rounded-lg hover:bg-[#0d3060] transition-colors disabled:opacity-60"
          >
            {saving ? '保存中...' : '发布文章'}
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
