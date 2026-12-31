'use client'

import { useState } from 'react'

interface Credential {
  name: string
  imageUrl?: string
}

export default function CredentialGallery({ credentials }: { credentials: Credential[] }) {
  const [selected, setSelected] = useState<string | null>(null)

  return (
    <>
      {/* 网格 */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
        {credentials.map((c, i) => (
          <div
            key={i}
            onClick={() => c.imageUrl && setSelected(c.imageUrl)}
            className={`bg-white rounded-xl border border-gray-100 overflow-hidden transition-all ${
              c.imageUrl ? 'hover:shadow-lg hover:border-[var(--brand-gold)]/30 cursor-pointer group' : 'p-6'
            }`}
          >
            {c.imageUrl ? (
              <>
                <div className="min-h-[200px] max-h-64 bg-gray-50 flex items-center justify-center overflow-hidden">
                  <img
                    loading="lazy" decoding="async"
                    src={c.imageUrl}
                    alt={c.name}
                    className="max-w-full max-h-60 object-contain group-hover:scale-105 transition-transform duration-300"
                  />
                </div>
                <div className="p-4">
                  <h3 className="font-semibold text-gray-800 text-sm text-center">{c.name}</h3>
                  <p className="text-xs text-brand-blue text-center mt-1 opacity-0 group-hover:opacity-100 transition-opacity">
                    点击查看大图
                  </p>
                </div>
              </>
            ) : (
              <div className="text-center py-8">
                <p className="text-2xl mb-2">📜</p>
                <h3 className="font-semibold text-gray-800 text-sm">{c.name}</h3>
                <p className="text-xs text-gray-400 mt-1">暂无图片</p>
              </div>
            )}
          </div>
        ))}
      </div>

      {/* 灯箱 */}
      {selected && (
        <div
          className="fixed inset-0 z-50 bg-black/80 flex items-center justify-center p-4"
          onClick={() => setSelected(null)}
        >
          <button
            onClick={() => setSelected(null)}
            className="absolute top-4 right-4 text-white text-3xl hover:text-gray-300"
          >
            ✕
          </button>
          <img
            src={selected}
            alt="证书"
            className="max-w-full max-h-[90vh] object-contain rounded-lg"
            onClick={(e) => e.stopPropagation()}
          />
        </div>
      )}
    </>
  )
}
