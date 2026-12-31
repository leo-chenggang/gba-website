'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import ImageUploader from '@/components/ui/ImageUploader'

export default function NewTeamPage() {
  const router = useRouter()
  const [loading, setLoading] = useState(false)
  const [form, setForm] = useState({
    name: '', title: '', category: '医疗团队', bio: '', specialties: '', order: 0, photoUrl: '',
  })

  const set = (k: string, v: string | number) => setForm((f) => ({ ...f, [k]: v }))

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    try {
      const res = await fetch('/api/team', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      })
      if (res.ok) {
        router.push('/admin/team')
      } else {
        let errMsg = '保存失败'
        try {
          const err = await res.json()
          errMsg = err.error || errMsg
        } catch {
          errMsg = `保存失败 (HTTP ${res.status})`
        }
        alert(errMsg)
        setLoading(false)
      }
    } catch (err) {
      alert('网络错误，请重试')
      setLoading(false)
    }
  }

  return (
    <div className="max-w-2xl">
      <div className="mb-6">
        <h2 className="text-2xl font-bold text-gray-800">添加团队成员</h2>
        <p className="text-sm text-gray-500 mt-1">填写成员信息后点击保存</p>
      </div>

      <form onSubmit={handleSubmit} className="bg-white rounded-xl shadow-sm border border-gray-100 p-6 space-y-5">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">姓名 *</label>
          <input
            required value={form.name}
            onChange={(e) => set('name', e.target.value)}
            className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-brand-navy"
            placeholder="成员姓名"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">职位 *</label>
          <input
            required value={form.title}
            onChange={(e) => set('title', e.target.value)}
            className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-brand-navy"
            placeholder="职位名称"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">所属分类</label>
          <select
            value={form.category}
            onChange={(e) => set('category', e.target.value)}
            className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-brand-navy"
          >
            <option value="医疗团队">医疗团队</option>
            <option value="管理团队">管理团队</option>
            <option value="顾问团队">顾问团队</option>
          </select>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">个人简介</label>
          <textarea
            value={form.bio}
            onChange={(e) => set('bio', e.target.value)}
            rows={4}
            className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-brand-navy resize-none"
            placeholder="个人简介（可选）"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">专长标签</label>
          <input
            value={form.specialties}
            onChange={(e) => set('specialties', e.target.value)}
            className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-brand-navy"
            placeholder="用逗号分隔，如：内科,心血管,糖尿病"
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
          <input
            type="number" min={0} value={form.order}
            onChange={(e) => set('order', parseInt(e.target.value) || 0)}
            className="w-32 px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-brand-navy"
          />
          <p className="text-xs text-gray-400 mt-1">数字越小排越前</p>
        </div>

        <div className="flex gap-3 pt-2">
          <button
            type="submit"
            disabled={loading}
            className="px-6 py-2 bg-brand-navy text-white text-sm font-semibold rounded-lg hover:bg-brand-navy-soft transition-colors disabled:opacity-60"
          >
            {loading ? '保存中...' : '保存成员'}
          </button>
          <button
            type="button"
            onClick={() => router.back()}
            className="px-6 py-2 bg-gray-100 text-gray-600 text-sm font-semibold rounded-lg hover:bg-gray-200 transition-colors"
          >
            取消
          </button>
        </div>
      </form>
    </div>
  )
}
