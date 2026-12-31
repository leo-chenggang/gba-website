'use client'

import { useEffect, useState } from 'react'
import { useRouter, useParams } from 'next/navigation'
import ImageUploader from '@/components/ui/ImageUploader'
import BlockEditor from '@/components/admin/BlockEditor'
import type { ContentBlock } from '@/lib/contentBlocks'

const DISEASE_TAGS = ['高血压', '高血脂', '冠心病/抗栓', '高尿酸/痛风', '糖尿病', '居家心电监测']

const STATUS_OPTIONS = [
  { value: 'DRAFT', label: '草稿' },
  { value: 'REVIEW', label: '待审校' },
  { value: 'SCHEDULED', label: '定时发布' },
  { value: 'PUBLISHED', label: '已发布' },
  { value: 'ARCHIVED', label: '已下线' },
]

interface Article {
  id: number
  title: string
  subtitle: string | null
  slug: string
  summary: string | null
  titleTc: string | null
  subtitleTc: string | null
  summaryTc: string | null
  contentJsonTc: string | null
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
  status: string | null
  publishAt: string | null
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
  const [revisions, setRevisions] = useState<{ id: number; createdAt: string; reviewComment?: string; snapshot: any }[]>([])
  const [showRevisions, setShowRevisions] = useState(false)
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
        loadRevisions()
      })
      .catch((err) => { setError('操作失败，请重试'); setLoading(false) })
  }, [id])

  const set = (k: string, v: string | number | boolean | null) => setForm((f) => (f ? { ...f, [k]: v } : f))
  const toggleTag = (t: string) => setTags((p) => (p.includes(t) ? p.filter((x) => x !== t) : [...p, t]))

  const handleConvertTc = async () => {
    if (!form) return
    setSaving(true)
    try {
      const res = await fetch('/api/news/convert-tc', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ title: form.title, subtitle: form.subtitle, summary: form.summary, contentJson: JSON.stringify(blocks) }),
      })
      const data = await res.json()
      if (!res.ok) { alert('转换失败：' + (data.error || res.status)); return }
      setForm((f) => f ? { ...f, titleTc: data.titleTc, subtitleTc: data.subtitleTc, summaryTc: data.summaryTc, contentJsonTc: data.contentJsonTc } : f)
      alert('✅ 简繁转换完成，已生成繁体版本')
    } catch (e) {
      alert('转换失败：' + String(e))
    } finally {
      setSaving(false)
    }
  }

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
          published: form.status === 'PUBLISHED',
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
      alert('保存失败，请重试')
      setSaving(false)
    }
  }

  const loadRevisions = () => {
    fetch(`/api/news/${id}/revisions`)
      .then((r) => r.json())
      .then((data) => setRevisions(Array.isArray(data) ? data : []))
      .catch(() => {})
  }

  const rollback = async (revId: number) => {
    if (!confirm('确定回滚到此版本吗？当前内容将被覆盖')) return
    const res = await fetch(`/api/news/${id}/revisions`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ revisionId: revId }),
    })
    if (res.ok) { alert('✅ 回滚成功，正在刷新'); window.location.reload() }
    else alert('回滚失败')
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
          <button onClick={handleSave} disabled={saving} className="px-6 py-2 bg-brand-navy text-white text-sm font-semibold rounded-lg hover:bg-brand-navy-soft disabled:opacity-60">{saving ? '保存中...' : '保存修改'}</button>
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
        <div className="flex items-center justify-between">
          <p className="text-sm font-bold text-gray-800">医疗元数据</p>
          <button onClick={handleConvertTc} disabled={saving} className="px-3 py-1.5 text-xs font-semibold text-clinical-teal border border-clinical-teal rounded-lg hover:bg-[#F0F9F8] disabled:opacity-60">
            {form.contentJsonTc ? '✓ 已转换繁体' : '简体 → 繁体一键转换'}
          </button>
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1.5">慢病标签</label>
          <div className="flex flex-wrap gap-2">
            {DISEASE_TAGS.map((t) => (
              <button key={t} onClick={() => toggleTag(t)} className={`px-3 py-1.5 text-sm rounded-full border ${tags.includes(t) ? 'bg-clinical-navy text-white border-clinical-navy' : 'bg-white text-gray-600 border-gray-200'}`}>{t}</button>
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

      {/* 发布状态机 + 版本历史 */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6 mb-4">
        <div className="flex items-center justify-between mb-3">
          <p className="text-sm font-bold text-gray-800">发布状态机</p>
          <button onClick={() => { setShowRevisions(!showRevisions); if (!showRevisions) loadRevisions() }} className="text-xs text-clinical-teal font-semibold hover:underline">
            版本历史（{revisions.length}）
          </button>
        </div>
        <div className="flex flex-wrap gap-2 mb-3">
          {STATUS_OPTIONS.map((s) => (
            <button key={s.value} onClick={() => set('status', s.value)} className={`px-3 py-1.5 text-sm rounded-full border ${(form.status || 'PUBLISHED') === s.value ? 'bg-clinical-navy text-white border-clinical-navy' : 'bg-white text-gray-600 border-gray-200'}`}>
              {s.label}
            </button>
          ))}
        </div>
        {(form.status === 'SCHEDULED') && (
          <div className="mb-3">
            <label className="block text-sm font-medium text-gray-700 mb-1">定时发布时间</label>
            <input type="datetime-local" value={form.publishAt ? new Date(form.publishAt).toISOString().slice(0, 16) : ''} onChange={(e) => set('publishAt', e.target.value ? new Date(e.target.value).toISOString() : '')} className="px-3 py-2 border border-gray-200 rounded-lg text-sm" />
          </div>
        )}
        {showRevisions && (
          <div className="border-t border-gray-100 pt-3 space-y-2 max-h-64 overflow-y-auto">
            {revisions.length === 0 ? (
              <p className="text-xs text-gray-400">暂无版本历史（保存后自动记录快照）</p>
            ) : (
              revisions.map((r) => (
                <div key={r.id} className="flex items-center justify-between text-xs border-b border-gray-50 pb-2">
                  <div className="min-w-0">
                    <span className="text-gray-500">{new Date(r.createdAt).toLocaleString('zh-CN')}</span>
                    {r.reviewComment && <span className="text-gray-400 ml-2">· {r.reviewComment}</span>}
                  </div>
                  <button onClick={() => rollback(r.id)} className="text-clinical-teal font-semibold hover:underline shrink-0 ml-3">回滚</button>
                </div>
              ))
            )}
          </div>
        )}
      </div>

      <div className="flex gap-3">
        <button onClick={handleSave} disabled={saving} className="px-6 py-2 bg-brand-navy text-white text-sm font-semibold rounded-lg hover:bg-brand-navy-soft disabled:opacity-60">{saving ? '保存中...' : '保存修改'}</button>
        <button onClick={() => router.back()} className="px-6 py-2 bg-gray-100 text-gray-600 text-sm font-semibold rounded-lg hover:bg-gray-200">取消</button>
      </div>
    </div>
  )
}
