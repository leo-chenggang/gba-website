'use client'

import { useEffect, useState } from 'react'

interface Section {
  id: number
  key: string
  title: string
  conclusion: string
  riskLevel: string
  sortOrder: number
}

const RISK_OPTIONS = [
  { value: 'ok', label: '✅ 合规' },
  { value: 'warn', label: '⚠️ 边界' },
  { value: 'red', label: '🚫 红线' },
]

export default function ComplianceSectionsPage() {
  const [sections, setSections] = useState<Section[]>([])
  const [loading, setLoading] = useState(true)
  const [editKey, setEditKey] = useState<string | null>(null)
  const [editForm, setEditForm] = useState<{ conclusion: string; riskLevel: string; title: string } | null>(null)
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    fetch('/api/admin/compliance-sections')
      .then((r) => r.json())
      .then((d) => { setSections(d); setLoading(false) })
  }, [])

  const startEdit = (s: Section) => {
    setEditKey(s.key)
    setEditForm({ conclusion: s.conclusion, riskLevel: s.riskLevel, title: s.title })
  }

  const handleSave = async () => {
    if (!editForm || !editKey) return
    setSaving(true)
    try {
      const res = await fetch('/api/admin/compliance-sections', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ key: editKey, ...editForm }),
      })
      if (!res.ok) {
        const e = await res.json().catch(() => ({}))
        alert(e.error || '保存失败')
      } else {
        setEditKey(null); setEditForm(null)
        const d = await (await fetch('/api/admin/compliance-sections')).json()
        setSections(d)
      }
    } catch { alert('网络错误') }
    finally { setSaving(false) }
  }

  if (loading) return <div className="text-gray-500">加载中...</div>

  return (
    <div>
      <div className="mb-6">
        <h2 className="text-2xl font-bold text-gray-800">章节内容编辑</h2>
        <p className="text-sm text-gray-500 mt-1">调整各章节的「结论横幅」文案与风险等级，保存后前台文档实时生效</p>
      </div>

      <div className="space-y-3">
        {sections.map((s) => (
          <div key={s.key} className="bg-white rounded-xl border border-gray-200 p-5">
            <div className="flex items-center gap-3">
              <span className="w-8 h-8 rounded-lg bg-brand-navy text-brand-gold font-bold flex items-center justify-center text-sm shrink-0">{s.sortOrder <= 13 ? s.sortOrder : '附'}</span>
              <h3 className="font-semibold text-brand-navy flex-1">{s.title}</h3>
              <span className={`text-[11px] font-bold px-2.5 py-1 rounded-full ${
                s.riskLevel === 'ok' ? 'bg-green-100 text-green-700' : s.riskLevel === 'warn' ? 'bg-amber-100 text-amber-700' : 'bg-red-100 text-red-700'
              }`}>
                {RISK_OPTIONS.find((r) => r.value === s.riskLevel)?.label || s.riskLevel}
              </span>
              <button onClick={() => startEdit(s)} className="text-sm px-3 py-1.5 rounded-lg border border-gray-200 hover:bg-gray-50">编辑</button>
            </div>

            {editKey === s.key && editForm ? (
              <div className="border-t border-gray-100 mt-4 pt-4 space-y-3">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">章节标题</label>
                  <input value={editForm.title}
                    onChange={(e) => setEditForm({ ...editForm, title: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-brand-navy" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">结论横幅文案</label>
                  <textarea value={editForm.conclusion}
                    onChange={(e) => setEditForm({ ...editForm, conclusion: e.target.value })}
                    rows={2}
                    className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-brand-navy" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">风险等级</label>
                  <div className="flex gap-2">
                    {RISK_OPTIONS.map((o) => (
                      <button key={o.value} onClick={() => setEditForm({ ...editForm, riskLevel: o.value })}
                        className={`px-4 py-2 rounded-lg text-sm border ${editForm.riskLevel === o.value ? 'border-brand-navy bg-brand-navy text-white font-semibold' : 'border-gray-200 hover:bg-gray-50'}`}>
                        {o.label}
                      </button>
                    ))}
                  </div>
                </div>
                <div className="flex gap-2">
                  <button onClick={handleSave} disabled={saving} className="px-4 py-2 bg-brand-navy text-white rounded-lg text-sm font-semibold disabled:opacity-60">保存</button>
                  <button onClick={() => { setEditKey(null); setEditForm(null) }} className="px-4 py-2 border border-gray-200 rounded-lg text-sm">取消</button>
                </div>
              </div>
            ) : (
              <p className="text-sm text-gray-500 mt-2">{s.conclusion}</p>
            )}
          </div>
        ))}
      </div>
    </div>
  )
}
