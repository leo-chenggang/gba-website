'use client'

import { useEffect, useState } from 'react'
import ImageUploader from '@/components/ui/ImageUploader'
import TwoFactorManager from '@/components/admin/TwoFactorManager'

interface Settings {
  siteName: string
  logoUrl:  string
  email:    string
  phone:    string
  address:  string
  weChat:   string
  linkedIn: string
  icpNumber: string
}

const defaultSettings: Settings = {
  siteName: '港壹医 · 大湾区生命科技',
  logoUrl:  '',
  email:    '',
  phone:    '',
  address:  '',
  weChat:   '',
  linkedIn: '',
  icpNumber: '',
}

export default function SettingsPage() {
  const [form, setForm]       = useState<Settings>(defaultSettings)
  const [loading, setLoading] = useState(true)
  const [saving, setSaving]   = useState(false)
  const [saved, setSaved]     = useState(false)

  useEffect(() => {
    fetch('/api/settings')
      .then((r) => r.json())
      .then((d) => { if (d) setForm({ ...defaultSettings, ...d }); setLoading(false) })
      .catch(() => setLoading(false))
  }, [])

  const set = (k: string, v: string) => setForm((f) => ({ ...f, [k]: v }))

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault()
    setSaving(true)
    try {
      const res = await fetch('/api/settings', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      })
      if (!res.ok) {
        const errData = await res.json().catch(() => ({}))
        alert(errData.error || '保存失败，请重试')
      } else {
        setSaved(true)
        setTimeout(() => setSaved(false), 3000)
      }
    } catch (err) {
      alert('网络错误，请重试')
    } finally {
      setSaving(false)
    }
  }

  if (loading) return (
    <div className="flex items-center justify-center h-64 text-gray-400">加载中...</div>
  )

  return (
    <div className="max-w-2xl">
      <div className="mb-6">
        <h2 className="text-2xl font-bold text-gray-800">全局设置</h2>
        <p className="text-sm text-gray-500 mt-1">网站基本信息、Logo 与联系方式</p>
      </div>

      <form onSubmit={handleSave} className="space-y-5">

        {/* ── 品牌信息 ── */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6 space-y-4">
          <h3 className="text-sm font-semibold text-gray-700 border-b border-gray-100 pb-3">品牌信息</h3>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">网站名称</label>
            <input
              value={form.siteName}
              onChange={(e) => set('siteName', e.target.value)}
              className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-brand-navy"
              placeholder="港壹医 · 大湾区生命科技"
            />
          </div>

          <ImageUploader
            value={form.logoUrl}
            onChange={(url) => set('logoUrl', url)}
            folder="logo"
            label="网站 Logo"
            aspectRatio="3:1"
          />
        </div>

        {/* ── 联系方式 ── */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6 space-y-4">
          <h3 className="text-sm font-semibold text-gray-700 border-b border-gray-100 pb-3">联系方式</h3>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">电子邮件</label>
            <input
              type="email"
              value={form.email}
              onChange={(e) => set('email', e.target.value)}
              className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-brand-navy"
              placeholder="contact@gbalifescience.com"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">联系电话</label>
            <input
              value={form.phone}
              onChange={(e) => set('phone', e.target.value)}
              className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-brand-navy"
              placeholder="+852 xxxx xxxx"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">公司地址</label>
            <textarea
              value={form.address}
              onChange={(e) => set('address', e.target.value)}
              rows={2}
              className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-brand-navy resize-none"
              placeholder="香港..."
            />
          </div>
        </div>

        {/* ── 社交媒体 ── */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6 space-y-4">
          <h3 className="text-sm font-semibold text-gray-700 border-b border-gray-100 pb-3">社交媒体</h3>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">微信公众号</label>
            <input
              value={form.weChat}
              onChange={(e) => set('weChat', e.target.value)}
              className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-brand-navy"
              placeholder="微信号或公众号名称"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">LinkedIn</label>
            <input
              value={form.linkedIn}
              onChange={(e) => set('linkedIn', e.target.value)}
              className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-brand-navy"
              placeholder="https://linkedin.com/company/..."
            />
          </div>
        </div>

        {/* ── 网站备案 ── */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6 space-y-4">
          <h3 className="text-sm font-semibold text-gray-700 border-b border-gray-100 pb-3">网站备案</h3>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">ICP 备案号</label>
            <input
              value={form.icpNumber}
              onChange={(e) => set('icpNumber', e.target.value)}
              className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-brand-navy"
              placeholder="例如：粤ICP备XXXXXXXX号"
            />
            <p className="text-xs text-gray-400 mt-1">内地网站备案号，将显示在网站底部并链接至工信部备案系统</p>
          </div>
        </div>

        {/* ── 保存按钮 ── */}
        <div className="flex items-center gap-4 pb-6">
          <button
            type="submit"
            disabled={saving}
            className="px-6 py-2 bg-brand-navy text-white text-sm font-semibold rounded-lg hover:bg-brand-navy-soft transition-colors disabled:opacity-60"
          >
            {saving ? '保存中...' : '保存设置'}
          </button>
          {saved && (
            <span className="text-sm text-green-600 font-medium">✅ 已保存</span>
          )}
        </div>

      </form>

      <TwoFactorManager />
    </div>
  )
}
