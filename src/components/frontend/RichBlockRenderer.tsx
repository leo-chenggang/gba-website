'use client'

import { useState } from 'react'
import Link from 'next/link'
import type { ContentBlock } from '@/lib/contentBlocks'
import { sanitizeHtml } from '@/lib/sanitize'

export type PackageRef = {
  name: string
  price: number
  imageUrl?: string | null
  slug: string
  hkRegNo?: string | null
}

const CALLOUT_STYLE = {
  info: { border: 'var(--clinical-navy)', bg: '#F4F7FB', text: 'var(--clinical-navy)', icon: '💡', label: '科普要点' },
  warning: { border: '#B45309', bg: '#FFF7ED', text: '#92400E', icon: '⚠️', label: '用药提醒' },
  danger: { border: '#C62828', bg: '#FEF2F2', text: '#991B1B', icon: '⛔', label: '就医红线' },
} as const

function Html({ html }: { html: string }) {
  return <span dangerouslySetInnerHTML={{ __html: sanitizeHtml(html) }} />
}

function CalloutBlock({ tone, title, html }: { tone: 'info' | 'warning' | 'danger'; title?: string; html: string }) {
  const s = CALLOUT_STYLE[tone]
  return (
    <div className="my-5 rounded-xl border-l-4 p-4" style={{ borderColor: s.border, background: s.bg }}>
      <div className="flex items-center gap-2 mb-1.5">
        <span className="text-base leading-none">{s.icon}</span>
        <span className="text-sm font-bold" style={{ color: s.text }}>{title || s.label}</span>
      </div>
      <div className="text-[15px] leading-relaxed" style={{ color: s.text }}><Html html={html} /></div>
    </div>
  )
}

function QuoteBlock({ html, author, role, org, avatarUrl }: { html: string; author?: string; role?: string; org?: string; avatarUrl?: string }) {
  return (
    <figure className="my-6 rounded-xl bg-[#F6F8FA] border border-gray-100 p-5">
      <blockquote className="border-l-4 border-clinical-teal pl-4 text-[16px] leading-relaxed text-gray-700">
        <Html html={html} />
      </blockquote>
      {(author || role || org) && (
        <figcaption className="mt-4 flex items-center gap-3">
          {avatarUrl && <img src={avatarUrl} alt={author || ''} className="w-10 h-10 rounded-full object-cover" />}
          <div>
            {author && <p className="text-sm font-bold text-clinical-navy">{author}</p>}
            {(role || org) && <p className="text-xs text-gray-500">{role}{role && org ? ' · ' : ''}{org}</p>}
          </div>
        </figcaption>
      )}
    </figure>
  )
}

function TableBlock({ headers, rows }: { headers: string[]; rows: string[][] }) {
  return (
    <div className="my-6 overflow-x-auto rounded-xl border border-gray-200">
      <table className="w-full text-sm border-collapse min-w-[560px]">
        <thead>
          <tr className="bg-clinical-navy text-white">
            {headers.map((h, i) => (
              <th key={i} className="px-4 py-3 text-left font-semibold whitespace-nowrap first:sticky first:left-0 first:bg-clinical-navy first:z-10">{h}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((r, ri) => (
            <tr key={ri} className={ri % 2 === 0 ? 'bg-white' : 'bg-[#F6F8FA]'}>
              {r.map((c, ci) => (
                <td key={ci} className={`px-4 py-3 text-gray-700 ${ci === 0 ? 'font-semibold text-clinical-navy whitespace-nowrap first:sticky first:left-0 first:bg-inherit first:z-10' : 'tabular-nums'}`}>{c}</td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

function TimelineBlock({ items }: { items: { title: string; text: string; time?: string }[] }) {
  return (
    <ol className="my-6 relative border-l-2 border-clinical-teal/30 ml-3 space-y-6">
      {items.map((it, i) => (
        <li key={i} className="relative pl-6">
          <span className="absolute -left-[13px] top-0.5 w-6 h-6 rounded-full bg-clinical-teal text-white text-xs font-bold flex items-center justify-center">{i + 1}</span>
          <div className="flex items-baseline gap-3">
            <h4 className="text-[15px] font-bold text-clinical-navy">{it.title}</h4>
            {it.time && <span className="text-xs text-gray-400 font-mono">{it.time}</span>}
          </div>
          <p className="text-sm text-gray-600 mt-1 leading-relaxed">{it.text}</p>
        </li>
      ))}
    </ol>
  )
}

function FaqBlock({ items }: { items: { q: string; a: string }[] }) {
  const [open, setOpen] = useState(0)
  return (
    <div className="my-6 space-y-2">
      {items.map((it, i) => (
        <div key={i} className="border border-gray-200 rounded-xl overflow-hidden">
          <button onClick={() => setOpen(open === i ? -1 : i)} className="w-full flex items-center justify-between px-4 py-3 bg-[#F6F8FA] hover:bg-[#EEF3F7] transition-colors text-left">
            <span className="text-sm font-semibold text-clinical-navy">{it.q}</span>
            <span className="text-clinical-teal text-lg leading-none">{open === i ? '−' : '+'}</span>
          </button>
          {open === i && <div className="px-4 py-3 text-sm text-gray-600 leading-relaxed"><Html html={it.a} /></div>}
        </div>
      ))}
    </div>
  )
}

function ImageBlock({ url, caption, source, layout }: { url: string; caption?: string; source?: string; layout?: string }) {
  const [zoom, setZoom] = useState(false)
  const wrapClass = layout === 'half' ? 'max-w-[48%] inline-block' : 'w-full'
  return (
    <figure className={`my-5 ${wrapClass}`}>
      <img src={url} alt={caption || ''} loading="lazy" onClick={() => setZoom(true)} className="w-full rounded-xl cursor-zoom-in" />
      {(caption || source) && (
        <figcaption className="text-xs text-gray-500 mt-2 text-center">
          {caption}{caption && source ? ' · ' : ''}{source && <span className="text-gray-400">图源：{source}</span>}
        </figcaption>
      )}
      {zoom && (
        <div className="fixed inset-0 z-[100] bg-black/95 flex items-center justify-center" onClick={() => setZoom(false)}>
          <img src={url} alt={caption || ''} className="max-w-[95vw] max-h-[95vh] object-contain" />
          <button className="absolute top-4 right-4 w-10 h-10 rounded-full bg-white/20 text-white text-xl">✕</button>
        </div>
      )}
    </figure>
  )
}

function GalleryBlock({ images }: { images: { url: string; caption?: string }[] }) {
  const [idx, setIdx] = useState<number | null>(null)
  const cols = images.length >= 3 ? 3 : images.length
  return (
    <div className="my-5">
      <div className={`grid gap-3 ${cols === 3 ? 'grid-cols-3' : cols === 2 ? 'grid-cols-2' : 'grid-cols-1'}`}>
        {images.map((im, i) => (
          <button key={i} onClick={() => setIdx(i)} className="rounded-xl overflow-hidden cursor-zoom-in aspect-video">
            <img src={im.url} alt={im.caption || ''} loading="lazy" className="w-full h-full object-cover" />
          </button>
        ))}
      </div>
      {idx !== null && (
        <div className="fixed inset-0 z-[100] bg-black/95 flex items-center justify-center" onClick={() => setIdx(null)}>
          <img src={images[idx].url} alt={images[idx].caption || ''} className="max-w-[95vw] max-h-[95vh] object-contain" />
          <button className="absolute top-4 right-4 w-10 h-10 rounded-full bg-white/20 text-white text-xl">✕</button>
        </div>
      )}
    </div>
  )
}

function PackageBlock({ pkg, caption }: { pkg?: PackageRef; caption?: string }) {
  if (!pkg) return null
  return (
    <div className="my-5 rounded-2xl border border-clinical-teal/30 bg-gradient-to-br from-[#F0F9F8] to-white p-5">
      <div className="flex items-center gap-4">
        {pkg.imageUrl && <img src={pkg.imageUrl} alt={pkg.name} className="w-20 h-20 rounded-xl object-contain bg-white border border-gray-100" />}
        <div className="flex-1 min-w-0">
          <p className="text-sm font-bold text-clinical-navy">{pkg.name}</p>
          {pkg.hkRegNo && <p className="text-xs text-gray-400 font-mono mt-0.5">{pkg.hkRegNo}</p>}
          <p className="text-lg font-extrabold text-clinical-teal mt-1">RMB {pkg.price.toLocaleString()}</p>
        </div>
        <Link href={`/rights/${pkg.slug}`} className="shrink-0 px-4 py-2 bg-clinical-teal text-white text-sm font-semibold rounded-lg hover:bg-[#0b6362] transition-colors">
          查看方案详情
        </Link>
      </div>
      {caption && <p className="text-xs text-gray-500 mt-3">{caption}</p>}
    </div>
  )
}

function ReferencesBlock({ items }: { items: { label: string; url?: string }[] }) {
  const [expanded, setExpanded] = useState(false)
  const shown = expanded ? items : items.slice(0, 5)
  return (
    <div className="my-6 rounded-xl bg-[#F6F8FA] border border-gray-100 p-4">
      <p className="text-xs font-bold text-clinical-navy mb-2">参考文献</p>
      <ol className="text-xs text-gray-600 space-y-1 list-decimal pl-4">
        {shown.map((it, i) => (
          <li key={i}>
            {it.url ? <a href={it.url} target="_blank" rel="noopener noreferrer" className="text-clinical-teal hover:underline">{it.label}</a> : it.label}
          </li>
        ))}
      </ol>
      {items.length > 5 && (
        <button onClick={() => setExpanded(!expanded)} className="text-xs text-clinical-teal mt-2 font-semibold hover:underline">
          {expanded ? '收起' : `展开全部 ${items.length} 条`}
        </button>
      )}
    </div>
  )
}

export default function RichBlockRenderer({ blocks, packages }: { blocks: ContentBlock[]; packages?: Record<number, PackageRef> }) {
  return (
    <div className="space-y-1">
      {blocks.map((b, i) => {
        switch (b.type) {
          case 'h2':
            return (
              <h2 key={i} id={`h-${i}`} className="text-xl font-bold text-clinical-navy mt-8 mb-3 pl-3 border-l-4 border-clinical-navy leading-snug scroll-mt-24">
                {b.text}
              </h2>
            )
          case 'h3':
            return <h3 key={i} id={`h-${i}`} className="text-lg font-bold text-clinical-navy mt-6 mb-2 leading-snug scroll-mt-24">{b.text}</h3>
          case 'paragraph':
            return <p key={i} className="text-[16px] leading-[1.75] text-gray-700 my-3"><Html html={b.html} /></p>
          case 'image':
            return <ImageBlock key={i} url={b.url} caption={b.caption} source={b.source} layout={b.layout} />
          case 'gallery':
            return <GalleryBlock key={i} images={b.images} />
          case 'callout':
            return <CalloutBlock key={i} tone={b.tone} title={b.title} html={b.html} />
          case 'quote':
            return <QuoteBlock key={i} html={b.html} author={b.author} role={b.role} org={b.org} avatarUrl={b.avatarUrl} />
          case 'table':
            return <TableBlock key={i} headers={b.headers} rows={b.rows} />
          case 'timeline':
            return <TimelineBlock key={i} items={b.items} />
          case 'faq':
            return <FaqBlock key={i} items={b.items} />
          case 'video':
            return (
              <div key={i} className="my-5">
                {b.title && <p className="text-sm font-semibold text-clinical-navy mb-2">{b.title}</p>}
                <video controls poster={b.coverUrl} className="w-full rounded-xl" src={b.url} />
              </div>
            )
          case 'package':
            return <PackageBlock key={i} pkg={packages?.[b.targetId]} caption={b.caption} />
          case 'references':
            return <ReferencesBlock key={i} items={b.items} />
          case 'divider':
            return <hr key={i} className="my-8 border-gray-200" />
          default:
            return null
        }
      })}
    </div>
  )
}
