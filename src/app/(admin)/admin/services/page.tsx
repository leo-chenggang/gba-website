'use client'

import { useEffect, useState } from 'react'
import ImageUploader from '@/components/ui/ImageUploader'

interface ServiceSection {
  id: number
  key: string
  title: string
  titleEn: string | null
  description: string | null
  imageUrl: string | null
}

const SERVICE_LABELS: Record<string, string> = {
  teleconsultation: '远程问诊',
  'pharmacy-delivery': '药品配送',
  'health-app': '健康 App',
  'drug-registration-hk': '香港药品注册',
  b2b: 'B2B 服务',
}

export default function ServicesManagePage() {
  const [sections, setSections] = useState<ServiceSection[]>([])
  const [loading, setLoading] = useState(true)
  const [editKey, setEditKey] = useState<string | null>(null)
  const [form, setForm] = useState({ title: '', titleEn: '', description: '', imageUrl: '' })
  const [saving, setSaving] = useState(false)

  const load = () =>
    fetch('/api/services')
      .then((r) => r.json())
      .then((d) => { setSections(d); setLoading(false) })

  useEffect(() => { load() }, [])

  const openEdit = (s: ServiceSection) => {
    setEditKey(s.key)
    setForm({
      title: s.title,
      titleEn: s.titleEn || '',
      description: s.description || '',
      imageUrl: s.imageUrl || '',
    })
  }

  const handleSave = async () => {
    if (!editKey) return
    setSaving(true)
    try {
      const res = await fetch('/api/services', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ key: editKey, ...form }),
      })
      if (!res.ok) {
        const errData = await res.json().catch(() => ({}))
        alert(errData.error || '保存失败，请重试')
      } else {
        setEditKey(null)
        load()
      }
    } catch (err) {
      alert('网络错误，请重试')
    } finally {
      setSaving(false)
    }
  }

  return (
    <div>
      <div className="mb-6">
        <h2 className="text-2xl font-bold text-gray-800">服务内容</h2>
        <p className="text-sm text-gray-500 mt-1">管理各服务板块文字与配图</p>
      </div>

      {loading ? (
        <div className="text-center py-16 text-gray-400 text-sm">加载中...</div>
      ) : (
        <div className="space-y-6">
          {/* 编辑面板 */}
          {editKey && (
            <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-5">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-sm font-semibold text-gray-700">
                  编辑：{SERVICE_LABELS[editKey] || editKey}
                </h3>
                <button
                  onClick={() => setEditKey(null)}
                  className="text-xs text-gray-400 hover:text-gray-600"
                >
                  取消
                </button>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                <div>
                  <label className="block text-xs text-gray-500 mb-1">中文标题</label>
                  <input
                    value={form.title}
                    onChange={(e) => setForm({ ...form, title: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-brand-navy"
                  />
                </div>
                <div>
                  <label className="block text-xs text-gray-500 mb-1">英文标题</label>
                  <input
                    value={form.titleEn}
                    onChange={(e) => setForm({ ...form, titleEn: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-brand-navy"
                  />
                </div>
                <div className="md:col-span-2">
                  <label className="block text-xs text-gray-500 mb-1">描述</label>
                  <textarea
                    value={form.description}
                    onChange={(e) => setForm({ ...form, description: e.target.value })}
                    rows={3}
                    className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-brand-navy resize-y"
                  />
                </div>
              </div>
              <ImageUploader
                value={form.imageUrl}
                onChange={(url) => setForm({ ...form, imageUrl: url })}
                folder="services"
                label="配图"
                aspectRatio="16:9"
              />
              <div className="mt-4 flex justify-end">
                <button
                  onClick={handleSave}
                  disabled={saving}
                  className="px-4 py-2 bg-brand-navy text-white text-sm font-semibold rounded-lg hover:bg-brand-navy-soft disabled:opacity-50"
                >
                  {saving ? '保存中...' : '保存'}
                </button>
              </div>
            </div>
          )}

          {/* 服务卡片列表 */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {sections.map((s) => (
              <div
                key={s.key}
                onClick={() => openEdit(s)}
                className="bg-white rounded-xl shadow-sm border border-gray-100 p-5 cursor-pointer hover:shadow-md hover:border-brand-navy/30 transition-all group"
              >
                <div className="w-full h-32 bg-gray-50 rounded-lg mb-3 overflow-hidden flex items-center justify-center">
                  {s.imageUrl ? (
                    <img src={s.imageUrl} alt={s.title} className="max-w-full max-h-full object-contain" />
                  ) : (
                    <span className="text-gray-400 text-2xl">⚕️</span>
                  )}
                </div>
                <h4 className="font-semibold text-gray-800 text-sm">{s.title}</h4>
                {s.titleEn && <p className="text-xs text-gray-400 mt-0.5">{s.titleEn}</p>}
                {s.description && (
                  <p className="text-xs text-gray-500 mt-1 line-clamp-2">{s.description}</p>
                )}
                <p className="text-xs text-brand-blue mt-2 opacity-0 group-hover:opacity-100 transition-opacity">
                  点击编辑 →
                </p>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}