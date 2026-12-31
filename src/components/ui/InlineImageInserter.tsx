'use client'

import { useState, useRef } from 'react'

export default function InlineImageInserter({ onInsert }: { onInsert: (url: string) => void }) {
  const [uploading, setUploading] = useState(false)
  const [uploadedUrl, setUploadedUrl] = useState('')
  const fileRef = useRef<HTMLInputElement>(null)

  const handleUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return
    setUploading(true)
    const fd = new FormData()
    fd.append('file', file)
    fd.append('folder', 'news')
    const res = await fetch('/api/upload', { method: 'POST', body: fd })
    if (res.ok) {
      const data = await res.json()
      setUploadedUrl(data.url)
    }
    setUploading(false)
  }

  return (
    <div className="flex items-center gap-2">
      <label className={`px-3 py-1.5 text-xs rounded-lg cursor-pointer transition-colors ${
        uploading ? 'bg-gray-300 text-gray-500' : 'bg-brand-navy text-white hover:bg-brand-navy-soft'
      }`}>
        {uploading ? '上传中...' : '📤 上传图片'}
        <input ref={fileRef} type="file" accept="image/*,application/pdf" className="hidden" onChange={handleUpload} disabled={uploading} />
      </label>
      {uploadedUrl && (
        <>
          <input
            value={uploadedUrl}
            readOnly
            className="flex-1 px-2 py-1.5 border border-gray-200 rounded text-xs bg-white truncate"
          />
          <button
            onClick={() => onInsert(uploadedUrl)}
            className="px-3 py-1.5 text-xs bg-green-600 text-white rounded-lg hover:bg-green-700 shrink-0"
          >
            插入
          </button>
        </>
      )}
    </div>
  )
}
