'use client'

import { useState, useRef } from 'react'
import Image from 'next/image'

interface Props {
  value: string        // 当前图片 URL
  onChange: (url: string) => void
  folder?: string      // 上传目录，默认 misc
  label?: string
  aspectRatio?: string // 预览比例提示，如 '16:9'
}

export default function ImageUploader({
  value,
  onChange,
  folder = 'misc',
  label = '封面图片',
  aspectRatio,
}: Props) {
  const [uploading, setUploading] = useState(false)
  const [error, setError]         = useState<string | null>(null)
  const [preview, setPreview]     = useState<string | null>(null)
  const inputRef = useRef<HTMLInputElement>(null)

  const handleFile = async (file: File) => {
    setError(null)

    // 本地预览
    const objectUrl = URL.createObjectURL(file)
    setPreview(objectUrl)
    setUploading(true)

    try {
      const fd = new FormData()
      fd.append('file', file)
      fd.append('folder', folder)

      const res = await fetch('/api/upload', { method: 'POST', body: fd })
      const data = await res.json()

      if (!res.ok) {
        setError(data.error || '上传失败')
        setPreview(null)
      } else {
        onChange(data.url)
        setPreview(null) // 用真实 URL 显示
      }
    } catch (err) {
      setError('操作失败，请重试')
      setPreview(null)
    } finally {
      setUploading(false)
    }
  }

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (file) handleFile(file)
  }

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault()
    const file = e.dataTransfer.files?.[0]
    if (file) handleFile(file)
  }

  const handleDragOver = (e: React.DragEvent) => e.preventDefault()

  const displayUrl = preview || value

  return (
    <div>
      <label className="block text-sm font-medium text-gray-700 mb-1">
        {label}
        {aspectRatio && (
          <span className="ml-2 text-xs text-gray-400 font-normal">建议比例 {aspectRatio}</span>
        )}
      </label>

      {/* 预览区 / 拖拽区 */}
      <div
        onDrop={handleDrop}
        onDragOver={handleDragOver}
        onClick={() => !uploading && inputRef.current?.click()}
        className={`
          relative w-full rounded-lg border-2 border-dashed transition-colors cursor-pointer
          ${uploading ? 'border-blue-300 bg-blue-50' : 'border-gray-200 hover:border-brand-navy bg-gray-50 hover:bg-gray-100'}
          ${displayUrl ? 'h-48' : 'h-32'}
        `}
      >
        {displayUrl ? (
          <>
            <Image
              src={displayUrl}
              alt="预览"
              fill
              className="object-contain rounded-lg p-1"
              unoptimized
            />
            {/* 遮罩 */}
            <div className="absolute inset-0 rounded-lg bg-black/0 hover:bg-black/30 transition-colors flex items-center justify-center">
              <span className="text-white text-sm font-medium opacity-0 hover:opacity-100 transition-opacity">
                点击更换图片
              </span>
            </div>
          </>
        ) : (
          <div className="absolute inset-0 flex flex-col items-center justify-center gap-2 text-gray-400">
            <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5}
                d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z"
              />
            </svg>
            <p className="text-sm">点击或拖拽上传图片</p>
            <p className="text-xs">JPG / PNG / WebP / GIF / SVG，最大 5MB</p>
          </div>
        )}

        {/* 上传中遮罩 */}
        {uploading && (
          <div className="absolute inset-0 rounded-lg bg-white/80 flex flex-col items-center justify-center gap-2">
            <div className="w-6 h-6 border-2 border-brand-navy border-t-transparent rounded-full animate-spin" />
            <p className="text-sm text-gray-500">上传中...</p>
          </div>
        )}
      </div>

      {/* 手动输入 URL */}
      <div className="mt-2 flex gap-2">
        <input
          type="text"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder="或直接粘贴图片 URL"
          className="flex-1 px-3 py-1.5 border border-gray-200 rounded-lg text-xs text-gray-600 focus:outline-none focus:ring-2 focus:ring-brand-navy"
        />
        {value && (
          <button
            type="button"
            onClick={() => { onChange(''); setPreview(null) }}
            className="px-3 py-1.5 text-xs text-red-500 border border-red-200 rounded-lg hover:bg-red-50 transition-colors"
          >
            清除
          </button>
        )}
      </div>

      {error && (
        <p className="mt-1.5 text-xs text-red-500">⚠️ {error}</p>
      )}

      <input
        ref={inputRef}
        type="file"
        accept="image/jpeg,image/png,image/webp,image/gif,image/svg+xml,image/bmp,image/tiff,application/pdf"
        className="hidden"
        onChange={handleInputChange}
      />
    </div>
  )
}
