'use client'

import { useState } from 'react'
import BundleCollage, { type CollageItem } from './BundleCollage'

export type GalleryFrame = {
  key: string
  title: string // 身份胶囊：港版名（内地常用名）
  subtitle: string // HK 注册号｜规格｜法定分类
  imageUrl?: string | null
  isCollage?: boolean
  collageItems?: CollageItem[]
  badge?: string // 帧类型标签（总览/实盒/注册号/背面/工艺）
}

export default function BundleGallery({ frames, caption }: { frames: GalleryFrame[]; caption?: string }) {
  const [active, setActive] = useState(0)
  const [zoom, setZoom] = useState(false)
  const [scale, setScale] = useState(1)

  if (frames.length === 0) return null
  const frame = frames[Math.min(active, frames.length - 1)]
  // 可放大的图：拼图帧取第一个有图单品，普通帧取 imageUrl
  const zoomableUrl = frame.isCollage
    ? (frame.collageItems?.find((c) => c.imageUrl)?.imageUrl || null)
    : (frame.imageUrl || null)

  return (
    <div>
      {/* 主画廊区 */}
      <div
        className="relative bg-white rounded-2xl overflow-hidden border border-white/15 cursor-zoom-in"
        onClick={() => zoomableUrl && setZoom(true)}
      >
        {frame.isCollage && frame.collageItems ? (
          <BundleCollage items={frame.collageItems} />
        ) : frame.imageUrl ? (
          <img src={frame.imageUrl} alt={frame.title} className="w-full aspect-square object-contain" />
        ) : (
          <div className="w-full aspect-square bg-[#F6F8FA] flex items-center justify-center text-gray-400 text-sm">
            暂无图片
          </div>
        )}
        {/* 帧类型标签 */}
        {frame.badge && (
          <span className="absolute top-2 left-2 text-[10px] font-bold px-2 py-0.5 rounded bg-clinical-navy/85 text-white">
            {frame.badge}
          </span>
        )}
      </div>

      {/* 缩略图条 */}
      {frames.length > 1 && (
        <div className="flex gap-2 mt-3 overflow-x-auto scrollbar-hide">
          {frames.map((f, i) => (
            <button
              key={f.key}
              onClick={() => setActive(i)}
              className={`shrink-0 w-14 h-14 rounded-lg overflow-hidden border-2 transition-colors ${
                i === active ? 'border-clinical-teal' : 'border-white/15 hover:border-white/40'
              }`}
            >
              {f.isCollage ? (
                <BundleCollage items={f.collageItems || []} />
              ) : f.imageUrl ? (
                <img src={f.imageUrl} alt={f.title} className="w-full h-full object-cover" />
              ) : (
                <div className="w-full h-full bg-[#F6F8FA]" />
              )}
            </button>
          ))}
        </div>
      )}

      {/* 身份胶囊信息条 */}
      <div className="mt-3 bg-white/10 border border-white/15 rounded-xl px-4 py-3">
        <p className="text-sm font-bold text-white leading-snug">{frame.title}</p>
        <p className="text-xs text-[#a9c0d8] mt-1 font-mono">{frame.subtitle}</p>
      </div>

      {caption && <p className="text-xs text-[#a9c0d8] mt-2">{caption}</p>}

      {/* Lightbox 放大镜（200% 缩放核验） */}
      {zoom && zoomableUrl && (
        <div
          className="fixed inset-0 z-[100] bg-black/95 flex items-center justify-center overflow-hidden"
          onClick={(e) => { if (e.target === e.currentTarget) setZoom(false) }}
        >
          {/* 缩放控制 */}
          <div className="absolute top-4 left-1/2 -translate-x-1/2 z-10 flex items-center gap-2 bg-white/10 rounded-full px-3 py-1.5 backdrop-blur">
            <button onClick={() => setScale((s) => Math.max(1, s - 0.5))} className="w-8 h-8 rounded-full bg-white/15 text-white text-lg font-bold hover:bg-white/25">−</button>
            <span className="text-white text-sm font-mono w-14 text-center">{Math.round(scale * 100)}%</span>
            <button onClick={() => setScale((s) => Math.min(3, s + 0.5))} className="w-8 h-8 rounded-full bg-white/15 text-white text-lg font-bold hover:bg-white/25">+</button>
            <button onClick={() => setScale(1)} className="text-white text-xs px-2 py-1 rounded bg-white/15 hover:bg-white/25">重置</button>
          </div>
          <button onClick={() => setZoom(false)} className="absolute top-4 right-4 w-10 h-10 rounded-full bg-white/20 text-white text-xl font-bold hover:bg-white/30 z-10">✕</button>

          {/* 可缩放图片（滚轮 / 按钮缩放至 200% 核验） */}
          <div
            className="relative overflow-auto max-w-[95vw] max-h-[95vh] cursor-grab active:cursor-grabbing"
            onWheel={(e) => setScale((s) => Math.min(3, Math.max(1, s + (e.deltaY < 0 ? 0.5 : -0.5))))}
          >
            <img
              src={zoomableUrl}
              alt={frame.title}
              className="object-contain transition-transform duration-200"
              style={{ width: `${90 * scale}vw`, height: `${90 * scale}vh` }}
              onClick={(e) => e.stopPropagation()}
            />
          </div>

          {/* 核验提示 */}
          <div className="absolute bottom-4 inset-x-0 flex justify-center px-4">
            <p className="bg-black/80 text-white text-xs px-4 py-2 rounded-full text-center max-w-xl">
              {frame.title} · {frame.subtitle} · 滚轮缩放至 200% 核验香港药盒英文名、产地及 HK 注册号印字
            </p>
          </div>
        </div>
      )}
    </div>
  )
}
