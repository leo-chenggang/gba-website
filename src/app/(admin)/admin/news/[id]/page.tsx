'use client'

import { useEffect, useState } from 'react'
import { useRouter, useParams } from 'next/navigation'
import ImageUploader from '@/components/ui/ImageUploader'
import BlockEditor from '@/components/admin/BlockEditor'
import type { ContentBlock } from '@/lib/contentBlocks'

const DISEASE_TAGS = ['高血压', '高血脂', '冠心病/抗栓', '高尿酸/痛风', '糖尿病', '居家心电监测']

interface Article {
  id: number
  title: string
  subtitle: string | null
  slug: string
  summary: string | null
  coverImageUrl: string | null
  category: string
  cardLayoutType: string
  diseaseTags: string | null
  authorName: string | null
  medicalReviewer: string | null
  readingMinutes: number | null
  seoTitle: string | null
  seoDesc: string | null
  contentJson: string | null
  published: boolean
}

export default function EditNewsPage() {
  const router = useRouter()
  const { id } = useParams<{ id: string }>()
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [deleting, setDeleting] = useState(false)
  const [form, setForm] = useState<Article | null>(null)
  const [blocks, setBlocks] = useState<ContentBlock[]>([])
  const [tags, setTags] = useState<string[]>([])
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    fetch(`/api/news/${id}`)
      .then(async (r) => {
        if (!r.ok) throw new Error(`HTTP ${r.status}`)
        return r.json()
      })
      .then((data: Article) => {
        setForm(data)
        // 解析 contentJson；无则从 content 降级（但编辑页拿不到 content，这里只处理 contentJson）
        try { setBlocks(data.contentJson ? JSON.parse(data.contentJson) : []) } catch { setBlocks([]) }
        try { setTags(data.diseaseTags ? JSON.parse(data.diseaseTags) : []) } catch { setTags([]) }
        setLoading(false)
      })
      .catch((err) => { setError(String(err)); setLoading(false) })
  }, [id])

  const set = (k: string, v: string | number | boolean) => setForm((f) => (f ? { ...f, [k]: v } : f))
  const toggleTag = (t: string) => setTags((p) => (p.includes(t) ? p.filter((x) => x !== t) : [...p, t]))

  const handleSave = async () => {
    if (!form) return
    setSaving(true)
    try {
      const res = await fetch(`/api/news/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...form,
          contentJson: JSON.stringify(blocks),
          diseaseTags: JSON.stringify(tags),
        }),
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
      if (res.ok) router.push('/admin/news')
      else { alert('删除失败'); setDeleting(false) }
    } catch { alert('删除失败'); setDeleting(false) }
  }

  if (loading) return <div className="flex items-center justify-center h-64 text-gray-400">加载中...</div>
  if (error) return <div className="flex items-center justify-center h-64 text-red-400">加载失败：{error}</div>
  if (!form) return <div className="flex items-center justify-center h-64 text-gray-400">文章不存在</div>

  return (
    <div className="max-w-4xl">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h2 className="text-2xl font-bold text-gray-800">编辑文章</h2>
          <p className="text-sm text-gray-500 mt-1 max-w-sm truncate">{form.title}</p>
        </div>
        <div className="flex gap-2">
          <button onClick={handleDelete} disabled={deleting} className="px-4 py-2 bg-red-50 text-red-600 text-sm font-semibold rounded-lg hover:bg-red-100 disabled:opacity-60">🗑 删除</button>
          <button onClick={handleSave} disabled={saving} className="px-6 py-2 bg-[#0A2647] text-white text-sm font-semibold rounded-lg hover:bg-[#0d3060] disabled:opacity-60">{saving ? '保存中...' : '保存修改'}</button>
        </div>
      </div>

      {/* 基础信息 */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6 space-y-4 mb-4">
        <div className="grid grid-cols-2 gap-4">
          <div className="col-span-2">
            <label className="block text-sm font-medium text-gray-700 mb-1">标题 *</label>
            <input value={form.title} onChange={(e) => set('title', e.target.value)} className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm" />
          </div>
          <div className="col-span-2">
            <label className="block text-sm font-medium text-gray-700 mb-1">副标题</label>
            <input value={form.subtitle || ''} onChange={(e) => set('subtitle', e.target.value)} className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm" />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">分类</label>
            <select value={form.category} onChange={(e) => set('category', e.target.value)} className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm">
              <option value="健康资讯">健康知识</option>
              <option value="行业动态">行业动态</option>
              <option value="政策法规">政策法规</option>
              <option value="公司新闻">公司新闻</option>
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">卡片形态</label>
            <select value={form.cardLayoutType || 'standard'} onChange={(e) => set('cardLayoutType', e.target.value)} className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm">
              <option value="standard">标准图文卡</option>
              <option value="big">大图深度专题卡</option>
              <option value="gallery">多图画廊卡</option>
              <option value="video">视频/讲座卡</option>
            </select>
          </div>
          <div className="col-span-2">
            <label className="block text-sm font-medium text-gray-700 mb-1">摘要</label>
            <textarea value={form.summary || ''} onChange={(e) => set('summary', e.target.value)} rows={2} className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm resize-none" />
          </div>
          <div className="col-span-2">
            <label className="block text-sm font-medium text-gray-700 mb-1">Slug（URL 标识）</label>
            <input value={form.slug} onChange={(e) => set('slug', e.target.value)} className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm font-mono" />
          </div>
        </div>
        <ImageUploader value={form.coverImageUrl || ''} onChange={(url) => set('coverImageUrl', url)} folder="news" label="封面图" aspectRatio="16:9" />
      </div>

      {/* 医疗元数据 */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6 space-y-4 mb-4">
        <p className="text-sm font-bold text-gray-800">医疗元数据</p>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1.5">慢病标签</label>
          <div className="flex flex-wrap gap-2">
            {DISEASE_TAGS.map((t) => (
              <button key={t} onClick={() => toggleTag(t)} className={`px-3 py-1.5 text-sm rounded-full border ${tags.includes(t) ? 'bg-[#0F2D52] text-white border-[#0F2D52]' : 'bg-white text-gray-600 border-gray-200'}`}>{t}</button>
            ))}
          </div>
        </div>
        <div className="grid grid-cols-3 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">作者/来源</label>
            <input value={form.authorName || ''} onChange={(e) => set('authorName', e.target.value)} className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm" />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">医学审校</label>
            <input value={form.medicalReviewer || ''} onChange={(e) => set('medicalReviewer', e.target.value)} className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm" />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">阅读时长(分钟)</label>
            <input type="number" value={form.readingMinutes || ''} onChange={(e) => set('readingMinutes', e.target.value ? Number(e.target.value) : null)} className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm" />
          </div>
        </div>
      </div>

      {/* 块级编辑器 */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6 mb-4">
        <p className="text-sm font-bold text-gray-800 mb-3">正文内容块</p>
        <BlockEditor value={blocks} onChange={setBlocks} />
      </div>

      <div className="flex items-center gap-3 mb-6">
        <input type="checkbox" id="published" checked={form.published} onChange={(e) => set('published', e.target.checked)} className="w-4 h-4 accent-[#0A2647]" />
        <label htmlFor="published" className="text-sm font-medium text-gray-700">已发布（取消勾选则改为草稿）</label>
      </div>

      <div className="flex gap-3">
        <button onClick={handleSave} disabled={saving} className="px-6 py-2 bg-[#0A2647] text-white text-sm font-semibold rounded-lg hover:bg-[#0d3060] disabled:opacity-60">{saving ? '保存中...' : '保存修改'}</button>
        <button onClick={() => router.back()} className="px-6 py-2 bg-gray-100 text-gray-600 text-sm font-semibold rounded-lg hover:bg-gray-200">取消</button>
      </div>
    </div>
  )
}
