'use client'

import { useEffect, useState, useRef } from 'react'

interface MediaFile {
  id: string
  filename: string
  url: string
  mimeType: string
  size: number
  folder: string
  createdAt: string
}

export default function MediaPage() {
  const [files, setFiles]       = useState<MediaFile[]>([])
  const [loading, setLoading]   = useState(true)
  const [uploading, setUploading] = useState(false)
  const [folder, setFolder]     = useState('misc')
  const inputRef                = useRef<HTMLInputElement>(null)

  const load = () =>
    fetch('/api/media').then((r) => r.json()).then((d) => { setFiles(d); setLoading(false) })

  useEffect(() => { load() }, [])

  const handleUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return
    setUploading(true)
    try {
      const fd = new FormData()
      fd.append('file', file)
      fd.append('folder', folder)
      const res = await fetch('/api/upload', { method: 'POST', body: fd })
      if (!res.ok) {
        const err = await res.json()
        alert(err.error || '上传失败')
      }
    } catch (err) {
      alert('上传失败，请重试')
    } finally {
      setUploading(false)
      if (inputRef.current) inputRef.current.value = ''
      load()
    }
  }

  const handleDelete = async (id: string, url: string) => {
    if (!confirm('确定删除该文件？')) return
    try {
      const res = await fetch(`/api/media/${id}`, { method: 'DELETE' })
      if (!res.ok) {
        const data = await res.json()
        alert('删除失败：' + (data.error || res.status))
      } else {
        load()
      }
    } catch (err) {
      alert('删除失败，请重试')
    }
  }

  const formatSize = (bytes: number) => {
    if (bytes < 1024) return `${bytes} B`
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`
    return `${(bytes / 1024 / 1024).toFixed(1)} MB`
  }

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h2 className="text-2xl font-bold text-gray-800">媒体库</h2>
          <p className="text-sm text-gray-500 mt-1">共 {files.length} 个文件</p>
        </div>

        {/* 上传区 */}
        <div className="flex items-center gap-3">
          <select value={folder} onChange={(e) => setFolder(e.target.value)}
            className="px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-brand-navy"
          >
            <option value="misc">通用</option>
            <option value="logo">Logo</option>
            <option value="banners">Banner</option>
            <option value="team">团队</option>
            <option value="news">新闻</option>
            <option value="partners">合作伙伴</option>
            <option value="services">服务</option>
          </select>
          <label className={`px-4 py-2 rounded-lg text-sm font-semibold cursor-pointer transition-colors ${
            uploading
              ? 'bg-gray-300 text-gray-500 cursor-not-allowed'
              : 'bg-brand-navy text-white hover:bg-brand-navy-soft'
          }`}>
            {uploading ? '上传中...' : '📤 上传图片'}
            <input ref={inputRef} type="file" accept="image/*" className="hidden"
              onChange={handleUpload} disabled={uploading}
            />
          </label>
        </div>
      </div>

      {/* 图片网格 */}
      {loading ? (
        <div className="text-center py-16 text-gray-400 text-sm">加载中...</div>
      ) : files.length === 0 ? (
        <div className="text-center py-16 text-gray-400">
          <p className="text-4xl mb-3">🖼️</p>
          <p className="text-sm">暂无文件，点击右上角上传</p>
        </div>
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4">
          {files.map((f) => (
            <div key={f.id} className="bg-white rounded-xl border border-gray-100 overflow-hidden shadow-sm group">
              <div className="relative aspect-square bg-gray-50 flex items-center justify-center overflow-hidden">
                <img src={f.url} alt={f.filename} className="max-w-full max-h-full object-contain" />
                {/* 悬浮操作 */}
                <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-2">
                  <button
                    onClick={() => navigator.clipboard.writeText(f.url)}
                    className="px-2 py-1 bg-white text-gray-800 text-xs rounded font-medium hover:bg-gray-100"
                  >
                    复制链接
                  </button>
                  <button
                    onClick={() => handleDelete(f.id, f.url)}
                    className="px-2 py-1 bg-red-500 text-white text-xs rounded font-medium hover:bg-red-600"
                  >
                    删除
                  </button>
                </div>
              </div>
              <div className="p-2">
                <p className="text-xs text-gray-600 truncate">{f.filename}</p>
                <p className="text-xs text-gray-400">{formatSize(f.size)}</p>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
