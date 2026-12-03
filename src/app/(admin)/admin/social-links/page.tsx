'use client'

import { useEffect, useState } from 'react'
import { Linkedin, MessageCircle, Facebook, Youtube, Twitter, Instagram, Plus, Pencil, Trash2, Check, X } from 'lucide-react'

interface SocialLink {
  id: number
  type: string
  name: string
  url: string | null
  account: string | null
  sortOrder: number
  isActive: boolean
}

const TYPE_META: Record<string, { label: string; icon: any; color: string }> = {
  wechat:     { label: '微信',     icon: MessageCircle, color: '#07C160' },
  linkedin:   { label: 'LinkedIn', icon: Linkedin,      color: '#0A66C2' },
  facebook:   { label: 'Facebook', icon: Facebook,      color: '#1877F2' },
  youtube:    { label: 'YouTube',  icon: Youtube,       color: '#FF0000' },
  x:          { label: 'X/Twitter',icon: Twitter,       color: '#000000' },
  instagram:  { label: 'Instagram',icon: Instagram,     color: '#E4405F' },
}

const EMPTY = { type: 'linkedin', name: '', url: '', account: '', sortOrder: 0 }

export default function SocialLinksPage() {
  const [links, setLinks] = useState<SocialLink[]>([])
  const [editing, setEditing] = useState<any>(null)
  const [showForm, setShowForm] = useState(false)
  const [loading, setLoading] = useState(true)

  const load = () => {
    fetch('/api/social-links?all=true').then((r) => r.json()).then((d) => { setLinks(d); setLoading(false) })
  }
  useEffect(load, [])

  const save = async (e: React.FormEvent) => {
    e.preventDefault()
    const url = editing?.id ? `/api/social-links/${editing.id}` : '/api/social-links'
    const method = editing?.id ? 'PUT' : 'POST'
    await fetch(url, { method, headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(editing) })
    setShowForm(false); setEditing(null); load()
  }

  const toggle = async (l: SocialLink) => {
    await fetch(`/api/social-links/${l.id}`, { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ ...l, isActive: !l.isActive }) })
    load()
  }

  const remove = async (id: number) => {
    if (!confirm('确定删除？')) return
    await fetch(`/api/social-links/${id}`, { method: 'DELETE' })
    load()
  }

  return (
    <div className="max-w-4xl">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h2 className="text-2xl font-bold text-gray-800">社交媒体</h2>
          <p className="text-sm text-gray-500 mt-1">管理公众号、LinkedIn（支持团队个人多个）等社交链接，显示在页脚</p>
        </div>
        <button onClick={() => { setEditing({ ...EMPTY }); setShowForm(true) }}
          className="flex items-center gap-1.5 px-4 py-2 bg-[#0A2647] text-white text-sm rounded-lg hover:bg-[#0d3060]">
          <Plus className="w-4 h-4" /> 添加链接
        </button>
      </div>

      {loading ? <div className="text-gray-400 text-sm py-8 text-center">加载中...</div> : (
        <div className="bg-white rounded-xl border border-gray-100 overflow-hidden">
          <table className="w-full text-sm">
            <thead className="bg-gray-50 text-left text-gray-500 text-xs">
              <tr>
                <th className="px-4 py-3">图标</th>
                <th className="px-4 py-3">名称</th>
                <th className="px-4 py-3">链接/账号</th>
                <th className="px-4 py-3">排序</th>
                <th className="px-4 py-3">状态</th>
                <th className="px-4 py-3 text-right">操作</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {links.map((l) => {
                const meta = TYPE_META[l.type] || TYPE_META.linkedin
                const Icon = meta.icon
                return (
                  <tr key={l.id} className={l.isActive ? '' : 'opacity-50'}>
                    <td className="px-4 py-3"><Icon className="w-5 h-5" style={{ color: meta.color }} /></td>
                    <td className="px-4 py-3">
                      <div className="font-medium text-gray-700">{l.name}</div>
                      <div className="text-xs text-gray-400">{meta.label}</div>
                    </td>
                    <td className="px-4 py-3 text-gray-500 text-xs break-all max-w-[200px]">{l.url || l.account || '—'}</td>
                    <td className="px-4 py-3 text-gray-500">{l.sortOrder}</td>
                    <td className="px-4 py-3">
                      <button onClick={() => toggle(l)} className={`px-2 py-0.5 rounded-full text-xs ${l.isActive ? 'bg-green-50 text-green-600' : 'bg-gray-100 text-gray-400'}`}>
                        {l.isActive ? '启用' : '禁用'}
                      </button>
                    </td>
                    <td className="px-4 py-3 text-right space-x-2">
                      <button onClick={() => { setEditing({ ...l }); setShowForm(true) }} className="text-gray-400 hover:text-[#0A2647]"><Pencil className="w-4 h-4 inline" /></button>
                      <button onClick={() => remove(l.id)} className="text-gray-400 hover:text-red-500"><Trash2 className="w-4 h-4 inline" /></button>
                    </td>
                  </tr>
                )
              })}
              {links.length === 0 && <tr><td colSpan={6} className="px-4 py-8 text-center text-gray-400">暂无社交媒体，点击「添加链接」开始</td></tr>}
            </tbody>
          </table>
        </div>
      )}

      {showForm && editing && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50" onClick={() => setShowForm(false)}>
          <form onSubmit={save} onClick={(e) => e.stopPropagation()} className="bg-white rounded-xl shadow-xl p-6 w-full max-w-md space-y-4">
            <h3 className="font-semibold text-gray-800">{editing.id ? '编辑' : '新增'}社交链接</h3>
            <div>
              <label className="block text-sm text-gray-600 mb-1">类型</label>
              <select value={editing.type} onChange={(e) => setEditing({ ...editing, type: e.target.value })}
                className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm">
                {Object.entries(TYPE_META).map(([k, v]) => <option key={k} value={k}>{v.label}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-sm text-gray-600 mb-1">显示名称 *</label>
              <input value={editing.name} onChange={(e) => setEditing({ ...editing, name: e.target.value })} required
                className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm" placeholder="如：官方公众号 / 张医生 LinkedIn" />
            </div>
            <div>
              <label className="block text-sm text-gray-600 mb-1">链接 URL（LinkedIn/Facebook 等）</label>
              <input value={editing.url || ''} onChange={(e) => setEditing({ ...editing, url: e.target.value })}
                className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm" placeholder="https://linkedin.com/in/..." />
            </div>
            <div>
              <label className="block text-sm text-gray-600 mb-1">账号（微信等无 URL 的）</label>
              <input value={editing.account || ''} onChange={(e) => setEditing({ ...editing, account: e.target.value })}
                className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm" placeholder="微信号" />
            </div>
            <div>
              <label className="block text-sm text-gray-600 mb-1">排序（越小越前）</label>
              <input type="number" value={editing.sortOrder} onChange={(e) => setEditing({ ...editing, sortOrder: parseInt(e.target.value) || 0 })}
                className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm" />
            </div>
            <div className="flex justify-end gap-3 pt-2">
              <button type="button" onClick={() => setShowForm(false)} className="px-4 py-2 text-sm text-gray-500 hover:text-gray-700">取消</button>
              <button type="submit" className="px-5 py-2 bg-[#0A2647] text-white text-sm rounded-lg">保存</button>
            </div>
          </form>
        </div>
      )}
    </div>
  )
}
