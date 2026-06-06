'use client'

import { useEffect, useState } from 'react'
import { useRouter, useParams } from 'next/navigation'
import ImageUploader from '@/components/ui/ImageUploader'

interface Member {
  id: number
  name: string
  nameEn: string | null
  title: string
  titleEn: string | null
  category: string
  bio: string | null
  photoUrl: string | null
  specialties: string | null
  sortOrder: number
}

export default function EditTeamPage() {
  const router = useRouter()
  const { id } = useParams<{ id: string }>()
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [deleting, setDeleting] = useState(false)
  const [form, setForm] = useState<Member | null>(null)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    fetch(`/api/team/${id}`)
      .then(async (r) => {
        if (!r.ok) throw new Error(`HTTP ${r.status}`)
        return r.json()
      })
      .then((data) => { setForm(data); setLoading(false) })
      .catch((err) => { setError(String(err)); setLoading(false) })
  }, [id])

  const set = (k: string, v: string | number) =>
    setForm((f) => f ? { ...f, [k]: v } : f)

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault()
    setSaving(true)
    try {
      const res = await fetch(`/api/team/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      })
      if (res.ok) {
        router.push('/admin/team')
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
    if (!confirm('确定要删除该成员吗？')) return
    setDeleting(true)
    try {
      const res = await fetch(`/api/team/${id}`, { method: 'DELETE' })
      if (res.ok) {
        router.push('/admin/team')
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
  if (!form)   return <div className="flex items-center justify-center h-64 text-gray-400">成员不存在</div>

  return (
    <div className="max-w-2xl">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h2 className="text-2xl font-bold text-gray-800">编辑成员</h2>
          <p className="text-sm text-gray-500 mt-1">{form.name}</p>
        </div>
        <button
          onClick={handleDelete}
          disabled={deleting}
          className="px-4 py-2 bg-red-50 text-red-600 text-sm font-semibold rounded-lg hover:bg-red-100 transition-colors disabled:opacity-60"
        >
          {deleting ? '删除中...' : '🗑 删除'}
        </button>
      </div>

      <form onSubmit={handleSave} className="bg-white rounded-xl shadow-sm border border-gray-100 p-6 space-y-5">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">姓名 *</label>
          <input required value={form.name}
            onChange={(e) => set('name', e.target.value)}
            className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#0A2647]"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">英文姓名</label>
          <input value={form.nameEn || ''}
            onChange={(e) => set('nameEn', e.target.value)}
            className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#0A2647]"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">职位 *</label>
          <input required value={form.title}
            onChange={(e) => set('title', e.target.value)}
            className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#0A2647]"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">英文职位</label>
          <input value={form.titleEn || ''}
            onChange={(e) => set('titleEn', e.target.value)}
            className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#0A2647]"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">所属分类</label>
          <select value={form.category || '医疗团队'}
            onChange={(e) => set('category', e.target.value)}
            className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#0A2647]"
          >
            <option value="医疗团队">医疗团队</option>
            <option value="管理团队">管理团队</option>
            <option value="顾问团队">顾问团队</option>
          </select>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">个人简介</label>
          <textarea value={form.bio || ''}
            onChange={(e) => set('bio', e.target.value)}
            rows={4}
            className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#0A2647] resize-none"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">专长标签</label>
          <input value={form.specialties || ''}
            onChange={(e) => set('specialties', e.target.value)}
            className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#0A2647]"
            placeholder="用逗号分隔，如：内科,心血管"
          />
        </div>

        <div>
          <ImageUploader
            value={form.photoUrl || ''}
            onChange={(url) => set('photoUrl', url)}
            folder="team"
            label="成员照片"
            aspectRatio="1:1"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">排序权重</label>
          <input type="number" min={0} value={form.sortOrder}
            onChange={(e) => set('sortOrder', parseInt(e.target.value) || 0)}
            className="w-32 px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#0A2647]"
          />
          <p className="text-xs text-gray-400 mt-1">数字越小排越前</p>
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
