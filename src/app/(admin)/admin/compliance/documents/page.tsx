'use client'

import { useEffect, useState } from 'react'
import ImageUploader from '@/components/ui/ImageUploader'

interface Doc {
  id: number
  title: string
  category: string
  fileUrl: string | null
  isPlaceholder: boolean
  sortOrder: number
}

const CATEGORIES: Record<string, string> = {
  license: '互联网医院执业许可证',
  doctor: '香港医生执业备案凭证',
  pharmacy: '香港药房经营资质',
  icp: 'ICP 许可证',
  'drug-info': '互联网药品信息服务备案',
  insurance: '保险保单摘要',
}

export default function ComplianceDocumentsPage() {
  const [docs, setDocs] = useState<Doc[]>([])
  const [loading, setLoading] = useState(true)
  const [editId, setEditId] = useState<number | null>(null)
  const [editForm, setEditForm] = useState<{ title: string; category: string; fileUrl: string } | null>(null)
  const [saving, setSaving] = useState(false)

  const load = () =>
    fetch('/api/admin/compliance-documents')
      .then((r) => r.json())
      .then((d) => { setDocs(d); setLoading(false) })

  useEffect(() => { load() }, [])

  const startEdit = (d: Doc) => {
    setEditId(d.id)
    setEditForm({ title: d.title, category: d.category, fileUrl: d.fileUrl || '' })
  }

  const handleSave = async () => {
    if (!editForm || editId === null) return
    setSaving(true)
    try {
      const res = await fetch(`/api/admin/compliance-documents/${editId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(editForm),
      })
      if (!res.ok) {
        const e = await res.json().catch(() => ({}))
        alert(e.error || '保存失败')
      } else {
        setEditId(null); setEditForm(null); load()
      }
    } catch {
      alert('网络错误，请重试')
    } finally {
      setSaving(false)
    }
  }

  const handleClearFile = async (d: Doc) => {
    if (!confirm(`确定移除「${d.title}」的文件？`)) return
    try {
      await fetch(`/api/admin/compliance-documents/${d.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ fileUrl: null }),
      })
      load()
    } catch { alert('操作失败') }
  }

  if (loading) return <div className="text-gray-500">加载中...</div>

  return (
    <div>
      <div className="mb-6">
        <h2 className="text-2xl font-bold text-gray-800">证明文件管理</h2>
        <p className="text-sm text-gray-500 mt-1">上传/替换资质证明文件，支持图片（JPG/PNG/WebP）与 PDF，单文件 ≤20MB</p>
      </div>

      <div className="space-y-4">
        {docs.map((d) => (
          <div key={d.id} className="bg-white rounded-xl border border-gray-200 p-5">
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center gap-2">
                <h3 className="font-semibold text-brand-navy">{d.title}</h3>
                <span className={`text-[11px] px-2 py-0.5 rounded-full ${d.isPlaceholder ? 'bg-gray-100 text-gray-500' : 'bg-green-100 text-green-700'}`}>
                  {d.isPlaceholder ? '待补充' : '已上传'}
                </span>
              </div>
              {!editId && (
                <div className="flex gap-2">
                  <button onClick={() => startEdit(d)} className="text-sm px-3 py-1.5 rounded-lg border border-gray-200 hover:bg-gray-50">编辑</button>
                  {d.fileUrl && (
                    <button onClick={() => handleClearFile(d)} className="text-sm px-3 py-1.5 rounded-lg border border-red-200 text-red-600 hover:bg-red-50">移除文件</button>
                  )}
                </div>
              )}
            </div>

            {editId === d.id && editForm ? (
              <div className="border-t border-gray-100 pt-4 space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">文件名称</label>
                    <input value={editForm.title}
                      onChange={(e) => setEditForm({ ...editForm, title: e.target.value })}
                      className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-brand-navy" />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">分类</label>
                    <select value={editForm.category}
                      onChange={(e) => setEditForm({ ...editForm, category: e.target.value })}
                      className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-brand-navy">
                      {Object.entries(CATEGORIES).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
                    </select>
                  </div>
                </div>

                {/* 上传附件（图片+PDF，复用现有上传组件） */}
                <ImageUploader
                  value={editForm.fileUrl}
                  onChange={(url) => setEditForm({ ...editForm, fileUrl: url })}
                  folder="compliance"
                  label="上传证明文件（图片或 PDF）"
                />

                <div className="flex gap-2">
                  <button onClick={handleSave} disabled={saving}
                    className="px-4 py-2 bg-brand-navy text-white rounded-lg text-sm font-semibold hover:bg-brand-navy-soft disabled:opacity-60">
                    {saving ? '保存中...' : '保存'}
                  </button>
                  <button onClick={() => { setEditId(null); setEditForm(null) }}
                    className="px-4 py-2 border border-gray-200 rounded-lg text-sm hover:bg-gray-50">取消</button>
                </div>
              </div>
            ) : (
              d.fileUrl ? (
                <div className="border-t border-gray-100 pt-3 flex items-center gap-3">
                  {d.fileUrl.toLowerCase().endsWith('.pdf') ? (
                    <span className="text-2xl">📄</span>
                  ) : (
                    <div className="w-24 h-16 bg-gray-50 rounded-lg overflow-hidden flex items-center justify-center border border-gray-200">
                      <img src={d.fileUrl} alt={d.title} className="max-w-full max-h-full object-contain" />
                    </div>
                  )}
                  <a href={d.fileUrl} target="_blank" rel="noopener noreferrer" className="text-sm text-amber-700 hover:underline">预览文件 →</a>
                </div>
              ) : (
                <div className="border-t border-gray-100 pt-3 text-sm text-gray-400">尚未上传文件（待补充）</div>
              )
            )}
          </div>
        ))}
      </div>
    </div>
  )
}
