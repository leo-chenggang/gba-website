'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import ImageUploader from '@/components/ui/ImageUploader'
import BlockEditor from '@/components/admin/BlockEditor'
import type { ContentBlock } from '@/lib/contentBlocks'

const DISEASE_TAGS = ['高血压', '高血脂', '冠心病/抗栓', '高尿酸/痛风', '糖尿病', '居家心电监测']

function generateSlug(title: string) {
  const ts = Date.now()
  const clean = title.trim().replace(/[^\w\u4e00-\u9fff-]/g, '').replace(/\s+/g, '-').slice(0, 40)
  const ascii = clean.replace(/[^\w-]/g, '').replace(/-+/g, '-').replace(/^-|-$/g, '')
  return `${ascii || 'article'}-${ts}`
}

export default function NewNewsPage() {
  const router = useRouter()
  const [saving, setSaving] = useState(false)
  const [importing, setImporting] = useState(false)
  const [importUrl, setImportUrl] = useState('')
  const [blocks, setBlocks] = useState<ContentBlock[]>([])
  const [form, setForm] = useState({
    title: '',
    subtitle: '',
    summary: '',
    titleTc: '',
    subtitleTc: '',
    summaryTc: '',
    contentJsonTc: '',
    coverImageUrl: '',
    category: '健康资讯',
    authorName: '',
    medicalReviewer: '香港药剂师团队',
    readingMinutes: '',
    cardLayoutType: 'standard',
    seoTitle: '',
    seoDesc: '',
    ogImageUrl: '',
    published: true,
  })
  const [tags, setTags] = useState<string[]>([])

  const set = (k: string, v: string) => setForm((f) => ({ ...f, [k]: v }))
  const toggleTag = (t: string) => setTags((p) => (p.includes(t) ? p.filter((x) => x !== t) : [...p, t]))

  // 公众号导入
  const handleImport = async () => {
    if (!importUrl.trim()) { alert('请粘贴微信公众号文章链接'); return }
    setImporting(true)
    try {
      const res = await fetch('/api/news/import-wechat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ url: importUrl.trim() }),
      })
      const data = await res.json()
      if (!res.ok) { alert('导入失败：' + (data.error || res.status)); return }
      if (data.blocks) setBlocks(data.blocks)
      if (data.title) set('title', data.title)
      if (data.coverImageUrl) set('coverImageUrl', data.coverImageUrl)
      if (data.summary) set('summary', data.summary)
      alert('导入成功，图片已自动转存。请检查内容块并补充封面图。')
    } catch (e) {
      alert('导入失败：' + String(e))
    } finally {
      setImporting(false)
    }
  }

  // 简繁一键转换
  const handleConvertTc = async () => {
    if (!form.title && blocks.length === 0) { alert('请先填写标题和内容'); return }
    setImporting(true)
    try {
      const res = await fetch('/api/news/convert-tc', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ title: form.title, subtitle: form.subtitle, summary: form.summary, contentJson: JSON.stringify(blocks) }),
      })
      const data = await res.json()
      if (!res.ok) { alert('转换失败：' + (data.error || res.status)); return }
      setForm((f) => ({ ...f, titleTc: data.titleTc, subtitleTc: data.subtitleTc, summaryTc: data.summaryTc, contentJsonTc: data.contentJsonTc }))
      alert('✅ 简繁转换完成，已生成繁体版本（港澳医疗术语可后续微调）')
    } catch (e) {
      alert('转换失败：' + String(e))
    } finally {
      setImporting(false)
    }
  }

  const handleSave = async () => {
    if (!form.title) { alert('请填写标题'); return }
    setSaving(true)
    try {
      const res = await fetch('/api/news', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...form,
          slug: generateSlug(form.title),
          contentJson: JSON.stringify(blocks),
          diseaseTags: JSON.stringify(tags),
          readingMinutes: form.readingMinutes ? Number(form.readingMinutes) : null,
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

  return (
    <div className="max-w-4xl">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h2 className="text-2xl font-bold text-gray-800">发布文章</h2>
          <p className="text-sm text-gray-500 mt-1">块级结构化编辑 · 支持微信公众号一键导入</p>
        </div>
        <button onClick={handleSave} disabled={saving} className="px-6 py-2 bg-brand-navy text-white text-sm font-semibold rounded-lg hover:bg-brand-navy-soft transition-colors disabled:opacity-60">
          {saving ? '保存中...' : '发布文章'}
        </button>
      </div>

      {/* 公众号导入 */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-4 mb-4">
        <p className="text-sm font-bold text-gray-800 mb-2">📥 从微信公众号导入</p>
        <div className="flex gap-2">
          <input value={importUrl} onChange={(e) => setImportUrl(e.target.value)} placeholder="粘贴 mp.weixin.qq.com 文章链接" className="flex-1 px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-clinical-teal" />
          <button onClick={handleImport} disabled={importing} className="px-4 py-2 bg-clinical-teal text-white text-sm font-semibold rounded-lg hover:bg-[#0b6362] disabled:opacity-60">
            {importing ? '导入中...' : '导入'}
          </button>
        </div>
      </div>

      {/* 基础信息 */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6 space-y-4 mb-4">
        <div className="grid grid-cols-2 gap-4">
          <div className="col-span-2">
            <label className="block text-sm font-medium text-gray-700 mb-1">标题 *</label>
            <input value={form.title} onChange={(e) => set('title', e.target.value)} className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-brand-navy" placeholder="请输入文章标题" />
          </div>
          <div className="col-span-2">
            <label className="block text-sm font-medium text-gray-700 mb-1">副标题</label>
            <input value={form.subtitle} onChange={(e) => set('subtitle', e.target.value)} className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm" placeholder="可选" />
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
            <select value={form.cardLayoutType} onChange={(e) => set('cardLayoutType', e.target.value)} className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm">
              <option value="standard">标准图文卡</option>
              <option value="big">大图深度专题卡</option>
              <option value="gallery">多图画廊卡</option>
              <option value="video">视频/讲座卡</option>
            </select>
          </div>
          <div className="col-span-2">
            <label className="block text-sm font-medium text-gray-700 mb-1">摘要</label>
            <textarea value={form.summary} onChange={(e) => set('summary', e.target.value)} rows={2} className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm resize-none" placeholder="列表页展示的导语" />
          </div>
        </div>

        <ImageUploader value={form.coverImageUrl} onChange={(url) => set('coverImageUrl', url)} folder="news" label="封面图" aspectRatio="16:9" />
      </div>

      {/* 医疗元数据 */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6 space-y-4 mb-4">
        <div className="flex items-center justify-between">
          <p className="text-sm font-bold text-gray-800">医疗元数据与传播配置</p>
          <button onClick={handleConvertTc} disabled={importing} className="px-3 py-1.5 text-xs font-semibold text-clinical-teal border border-clinical-teal rounded-lg hover:bg-[#F0F9F8] disabled:opacity-60">
            {form.contentJsonTc ? '✓ 已转换繁体' : '简体 → 繁体一键转换'}
          </button>
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1.5">慢病标签（可多选）</label>
          <div className="flex flex-wrap gap-2">
            {DISEASE_TAGS.map((t) => (
              <button key={t} onClick={() => toggleTag(t)} className={`px-3 py-1.5 text-sm rounded-full border ${tags.includes(t) ? 'bg-clinical-navy text-white border-clinical-navy' : 'bg-white text-gray-600 border-gray-200'}`}>
                {t}
              </button>
            ))}
          </div>
        </div>
        <div className="grid grid-cols-3 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">作者/来源</label>
            <input value={form.authorName} onChange={(e) => set('authorName', e.target.value)} className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm" />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">医学审校</label>
            <input value={form.medicalReviewer} onChange={(e) => set('medicalReviewer', e.target.value)} className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm" />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">阅读时长(分钟)</label>
            <input type="number" value={form.readingMinutes} onChange={(e) => set('readingMinutes', e.target.value)} className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm" placeholder="留空自动估算" />
          </div>
        </div>
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">SEO 标题</label>
            <input value={form.seoTitle} onChange={(e) => set('seoTitle', e.target.value)} className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm" />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">SEO 描述</label>
            <input value={form.seoDesc} onChange={(e) => set('seoDesc', e.target.value)} className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm" />
          </div>
        </div>
      </div>

      {/* 块级编辑器 */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6 mb-4">
        <p className="text-sm font-bold text-gray-800 mb-3">正文内容块（结构化编辑）</p>
        <BlockEditor value={blocks} onChange={setBlocks} />
      </div>

      {/* 发布状态 */}
      <div className="flex items-center gap-3 mb-6">
        <input type="checkbox" id="published" checked={form.published} onChange={(e) => set('published', e.target.checked ? 'true' : '')} className="w-4 h-4 accent-brand-navy" />
        <label htmlFor="published" className="text-sm font-medium text-gray-700">立即发布（取消勾选则保存为草稿）</label>
      </div>

      <div className="flex gap-3">
        <button onClick={handleSave} disabled={saving} className="px-6 py-2 bg-brand-navy text-white text-sm font-semibold rounded-lg hover:bg-brand-navy-soft transition-colors disabled:opacity-60">
          {saving ? '保存中...' : '保存并发布'}
        </button>
        <button onClick={() => router.back()} className="px-6 py-2 bg-gray-100 text-gray-600 text-sm font-semibold rounded-lg hover:bg-gray-200 transition-colors">取消</button>
      </div>
    </div>
  )
}
