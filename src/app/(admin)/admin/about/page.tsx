'use client'

import { useEffect, useState } from 'react'
import ImageUploader from '@/components/ui/ImageUploader'

interface Credential {
  id: string
  name: string
  imageUrl: string
}

export default function AboutManagePage() {
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [aboutIntro, setAboutIntro] = useState('')
  const [aboutMilestones, setAboutMilestones] = useState('')
  const [aboutCredentials, setAboutCredentials] = useState('')
  const [aboutCSR, setAboutCSR] = useState('')
  const [credentials, setCredentials] = useState<Credential[]>([])

  useEffect(() => {
    fetch('/api/settings')
      .then((r) => r.json())
      .then((d) => {
        if (d) {
          setAboutIntro(d.aboutIntro || '')
          setAboutMilestones(d.aboutMilestones || '')
          setAboutCSR(d.aboutCSR || '')
          try {
            setCredentials(JSON.parse(d.aboutCredentials || '[]'))
          } catch {
            setCredentials([])
          }
        }
        setLoading(false)
      })
  }, [])

  const handleSave = async () => {
    setSaving(true)
    try {
      const res = await fetch('/api/settings', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          aboutIntro,
          aboutMilestones,
          aboutCredentials: JSON.stringify(credentials),
          aboutCSR,
        }),
      })
      if (!res.ok) {
        const errData = await res.json().catch(() => ({}))
        alert(errData.error || '保存失败，请重试')
      } else {
        alert('保存成功')
      }
    } catch (err) {
      alert('网络错误，请重试')
    } finally {
      setSaving(false)
    }
  }

  const addCred = () => {
    setCredentials([...credentials, { id: Date.now().toString(), name: '', imageUrl: '' }])
  }

  const updateCred = (id: string, field: 'name' | 'imageUrl', value: string) => {
    setCredentials(credentials.map((c) => (c.id === id ? { ...c, [field]: value } : c)))
  }

  const removeCred = (id: string) => {
    if (!confirm('删除该证书？')) return
    setCredentials(credentials.filter((c) => c.id !== id))
  }

  return (
    <div>
      <div className="mb-6">
        <h2 className="text-2xl font-bold text-gray-800">关于我们</h2>
        <p className="text-sm text-gray-500 mt-1">管理公司简介、发展历程、资质证书</p>
      </div>

      {loading ? (
        <div className="text-center py-16 text-gray-400 text-sm">加载中...</div>
      ) : (
        <div className="space-y-6">
          {/* ===== 公司简介 ===== */}
          <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-5">
            <h3 className="text-sm font-semibold text-gray-700 mb-3">公司简介</h3>
            <textarea
              value={aboutIntro}
              onChange={(e) => setAboutIntro(e.target.value)}
              placeholder="请输入公司简介内容..."
              rows={8}
              className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#0A2647] resize-y"
            />
          </div>

          {/* ===== 发展历程 ===== */}
          <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-5">
            <h3 className="text-sm font-semibold text-gray-700 mb-3">
              发展历程
              <span className="text-xs text-gray-400 ml-2 font-normal">
                JSON：[{`{"year":"2020","title":"公司成立","desc":"..."}`}]
              </span>
            </h3>
            <textarea
              value={aboutMilestones}
              onChange={(e) => setAboutMilestones(e.target.value)}
              placeholder='[{"year":"2020","title":"公司成立","desc":"..."}]'
              rows={8}
              className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#0A2647] resize-y font-mono text-xs"
            />
          </div>

          {/* ===== 资质证书 — 先上传后命名 ===== */}
          <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-5">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-sm font-semibold text-gray-700">
                资质证书
                <span className="text-xs text-gray-400 ml-2 font-normal">
                  {credentials.length} 张证书
                </span>
              </h3>
              <button
                onClick={addCred}
                className="px-4 py-2 bg-[#0A2647] text-white text-sm font-semibold rounded-lg hover:bg-[#0d3060] transition-colors"
              >
                + 添加证书
              </button>
            </div>

            {/* 证书列表 */}
            {credentials.length > 0 ? (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                {credentials.map((cred, i) => (
                  <div key={cred.id} className="bg-gray-50 rounded-lg p-4 border border-gray-200">
                    {/* 上传区 */}
                    <ImageUploader
                      value={cred.imageUrl}
                      onChange={(url) => updateCred(cred.id, 'imageUrl', url)}
                      folder="credentials"
                      label={cred.imageUrl ? `证书 ${i + 1}` : `证书 ${i + 1} — 点击或拖拽上传`}
                      aspectRatio="4:3"
                    />
                    {/* 名字 + 删除 */}
                    <div className="flex items-center gap-2 mt-3">
                      <input
                        value={cred.name}
                        onChange={(e) => updateCred(cred.id, 'name', e.target.value)}
                        placeholder="输入证书名称（如：互联网医院牌照）"
                        className="flex-1 px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#0A2647]"
                      />
                      <button
                        onClick={() => removeCred(cred.id)}
                        className="px-3 py-2 text-xs text-red-500 border border-red-200 rounded-lg hover:bg-red-50 shrink-0"
                      >
                        删除
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-xs text-gray-400 mb-4 text-center py-8">
                👆 点击「+ 添加证书」开始添加
              </p>
            )}

            {/* 提示 + 保存 */}
            <div className="flex items-center justify-between pt-3 border-t border-gray-100">
              <p className="text-xs text-gray-400">
                💡 先上传图片，再填写名称。修改后请点击保存。
              </p>
            </div>
          </div>

          {/* ===== 社会责任 ===== */}
          <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-5">
            <h3 className="text-sm font-semibold text-gray-700 mb-3">社会责任</h3>
            <textarea
              value={aboutCSR}
              onChange={(e) => setAboutCSR(e.target.value)}
              placeholder="请输入企业社会责任相关内容..."
              rows={6}
              className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#0A2647] resize-y"
            />
          </div>

          {/* ===== 保存 ===== */}
          <div className="flex justify-end">
            <button
              onClick={handleSave}
              disabled={saving}
              className="px-6 py-2.5 bg-[#0A2647] text-white text-sm font-semibold rounded-lg hover:bg-[#0d3060] transition-colors disabled:opacity-50"
            >
              {saving ? '保存中...' : '保存全部设置'}
            </button>
          </div>
        </div>
      )}
    </div>
  )
}
