'use client'

import { useEffect, useMemo, useRef, useState } from 'react'
import Link from 'next/link'
import RichBlockRenderer, { type PackageRef } from './RichBlockRenderer'
import { extractToc, type ContentBlock } from '@/lib/contentBlocks'

export default function RichArticleReader({
  title,
  subtitle,
  category,
  authorName,
  medicalReviewer,
  readingMinutes,
  publishedAt,
  coverImageUrl,
  blocks,
  packages,
  relatedPackages = [],
}: {
  title: string
  subtitle?: string | null
  category: string
  authorName?: string | null
  medicalReviewer?: string | null
  readingMinutes?: number | null
  publishedAt?: string | null
  coverImageUrl?: string | null
  blocks: ContentBlock[]
  packages?: Record<number, PackageRef>
  relatedPackages?: PackageRef[]
}) {
  const toc = useMemo(() => extractToc(blocks), [blocks])
  const [activeId, setActiveId] = useState('')
  const [progress, setProgress] = useState(0)
  const [largeFont, setLargeFont] = useState(false)
  const [tocOpen, setTocOpen] = useState(false)
  const bodyRef = useRef<HTMLDivElement>(null)

  // 阅读进度条 + 当前章节高亮
  useEffect(() => {
    const onScroll = () => {
      const doc = document.documentElement
      const total = doc.scrollHeight - doc.clientHeight
      setProgress(total > 0 ? Math.min(100, (doc.scrollTop / total) * 100) : 0)
    }
    window.addEventListener('scroll', onScroll, { passive: true })
    onScroll()
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  useEffect(() => {
    if (toc.length === 0) return
    const obs = new IntersectionObserver(
      (entries) => {
        const visible = entries.filter((e) => e.isIntersecting).sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top)
        if (visible[0]) setActiveId(visible[0].target.id)
      },
      { rootMargin: '-80px 0px -60% 0px' }
    )
    toc.forEach((t) => {
      const el = document.getElementById(t.id)
      if (el) obs.observe(el)
    })
    return () => obs.disconnect()
  }, [toc])

  const fontSize = largeFont ? 20 : 17

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative">
      {/* 顶部阅读进度条 */}
      <div className="fixed top-0 left-0 right-0 h-[3px] z-[90] bg-transparent">
        <div className="h-full bg-clinical-teal transition-[width] duration-100" style={{ width: `${progress}%` }} />
      </div>

      <div className="grid lg:grid-cols-[220px_1fr_300px] gap-10">
        {/* 左侧 TOC（桌面端吸顶） */}
        {toc.length > 0 && (
          <aside className="hidden lg:block">
            <div className="sticky top-24 space-y-4">
              <p className="text-xs font-bold tracking-[1px] text-gray-400 uppercase">本文目录</p>
              <nav className="space-y-1 border-l border-gray-200">
                {toc.map((t) => (
                  <a
                    key={t.id}
                    href={`#${t.id}`}
                    className={`block text-[13px] py-1 pl-3 border-l-2 -ml-px transition-colors ${
                      activeId === t.id ? 'border-clinical-teal text-clinical-teal font-semibold' : 'border-transparent text-gray-500 hover:text-clinical-navy'
                    }`}
                    style={{ paddingLeft: t.level === 3 ? '24px' : '12px' }}
                  >
                    {t.text}
                  </a>
                ))}
              </nav>
              {/* 字号切换 */}
              <div className="pt-4 border-t border-gray-100">
                <p className="text-xs font-bold tracking-[1px] text-gray-400 uppercase mb-2">字号</p>
                <div className="flex gap-2">
                  <button onClick={() => setLargeFont(false)} className={`px-3 py-1.5 text-xs rounded-lg border ${!largeFont ? 'bg-clinical-navy text-white border-clinical-navy' : 'text-gray-500 border-gray-200'}`}>标准</button>
                  <button onClick={() => setLargeFont(true)} className={`px-3 py-1.5 text-xs rounded-lg border ${largeFont ? 'bg-clinical-navy text-white border-clinical-navy' : 'text-gray-500 border-gray-200'}`}>大号</button>
                </div>
              </div>
            </div>
          </aside>
        )}

        {/* 主阅读区 */}
        <div className="min-w-0">
          {/* 头部 */}
          <header className="mb-6">
            <div className="flex flex-wrap items-center gap-2 mb-3">
              <span className="px-3 py-1 bg-clinical-navy text-white text-xs rounded-full">{category}</span>
              {readingMinutes && <span className="text-xs text-gray-400">预计阅读 {readingMinutes} 分钟</span>}
              {/* 简繁切换 */}
              <button
                onClick={() => { document.cookie = 'lang=' + (document.cookie.includes('lang=tc') ? 'cn' : 'tc') + ';path=/;max-age=31536000'; window.location.reload() }}
                className="ml-auto text-xs text-clinical-teal font-semibold hover:underline"
              >
                {typeof document !== 'undefined' && document.cookie.includes('lang=tc') ? '切简体' : '切繁體'}
              </button>
            </div>
            <h1 className="text-2xl sm:text-3xl font-bold text-clinical-navy leading-snug">{title}</h1>
            {subtitle && <p className="text-lg text-gray-500 mt-2 leading-relaxed">{subtitle}</p>}
            <div className="flex flex-wrap items-center gap-x-4 gap-y-1 mt-4 text-xs text-gray-500">
              {authorName && <span>作者 / 来源：{authorName}</span>}
              {publishedAt && <span>{new Date(publishedAt).toLocaleDateString('zh-HK', { year: 'numeric', month: 'long', day: 'numeric' })}</span>}
              {medicalReviewer && (
                <span className="inline-flex items-center gap-1 px-2 py-0.5 bg-[#F0F9F8] text-clinical-teal rounded">
                  <span className="text-[10px]">🩺</span> {medicalReviewer} 审校
                </span>
              )}
            </div>
          </header>

          {coverImageUrl && (
            <img src={coverImageUrl} alt={title} className="w-full rounded-xl mb-6 object-cover max-h-96" />
          )}

          {/* 正文（字号可调） */}
          <div ref={bodyRef} style={{ fontSize, lineHeight: 1.75 }} className="text-gray-700">
            <RichBlockRenderer blocks={blocks} packages={packages} />
          </div>

          {/* 文末关联权益包 */}
          {relatedPackages.length > 0 && (
            <div className="mt-12 border-t border-gray-100 pt-8">
              <h3 className="text-lg font-bold text-clinical-navy mb-4">相关慢病权益包</h3>
              <div className="flex gap-4 overflow-x-auto pb-2">
                {relatedPackages.map((p) => (
                  <Link key={p.slug} href={`/rights/${p.slug}`} className="shrink-0 w-56 rounded-2xl border border-gray-200 p-4 hover:border-clinical-teal transition-colors">
                    {p.imageUrl && <img src={p.imageUrl} alt={p.name} className="w-full h-28 object-contain mb-3" />}
                    <p className="text-sm font-bold text-clinical-navy leading-snug">{p.name}</p>
                    <p className="text-clinical-teal font-extrabold mt-1">RMB {p.price.toLocaleString()}</p>
                  </Link>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* 右侧转化区（桌面端） */}
        <aside className="hidden lg:block">
          <div className="sticky top-24 space-y-4">
            <div className="rounded-2xl bg-gradient-to-br from-clinical-navy to-brand-navy-soft text-white p-5">
              <p className="text-sm font-bold mb-2">有慢病管理需求？</p>
              <p className="text-xs text-[#cfe0f2] leading-relaxed mb-4">浏览 57+ 款跨境慢病权益包，香港医生视频复诊评估后凭方配药。</p>
              <Link href="/rights" className="block text-center px-4 py-2 bg-clinical-teal text-white text-sm font-semibold rounded-lg hover:bg-[#0b6362] transition-colors">
                浏览权益包频道
              </Link>
            </div>
            <div className="rounded-2xl border border-gray-200 p-4">
              <p className="text-xs font-bold text-clinical-navy mb-2">B 端机构合作</p>
              <p className="text-xs text-gray-500 leading-relaxed mb-3">为保险、体检、企业健康管理机构提供慢病权益包一站式采购与定制。</p>
              <Link href="/rights/b2b" className="text-xs text-clinical-teal font-semibold hover:underline">机构采购通道 →</Link>
            </div>
          </div>
        </aside>
      </div>

      {/* 移动端浮动工具栏 */}
      <div className="lg:hidden fixed bottom-20 right-4 z-[80] flex flex-col gap-2">
        {toc.length > 0 && (
          <button onClick={() => setTocOpen(true)} className="w-11 h-11 rounded-full bg-clinical-navy text-white shadow-lg flex items-center justify-center">
            ☰
          </button>
        )}
        <button onClick={() => setLargeFont(!largeFont)} className="w-11 h-11 rounded-full bg-white border border-gray-200 text-clinical-navy shadow-lg flex items-center justify-center text-sm font-bold">
          {largeFont ? 'A' : 'A'}
        </button>
      </div>

      {/* 移动端目录抽屉 */}
      {tocOpen && (
        <div className="lg:hidden fixed inset-0 z-[100]">
          <div className="absolute inset-0 bg-black/40" onClick={() => setTocOpen(false)} />
          <div className="absolute left-0 top-0 bottom-0 w-72 bg-white p-5 overflow-y-auto">
            <div className="flex items-center justify-between mb-4">
              <p className="text-sm font-bold text-clinical-navy">本文目录</p>
              <button onClick={() => setTocOpen(false)} className="text-gray-400 text-xl">✕</button>
            </div>
            <nav className="space-y-1">
              {toc.map((t) => (
                <a key={t.id} href={`#${t.id}`} onClick={() => setTocOpen(false)} className="block text-sm py-1.5 text-gray-600 border-b border-gray-50">
                  {t.text}
                </a>
              ))}
            </nav>
          </div>
        </div>
      )}
    </div>
  )
}
