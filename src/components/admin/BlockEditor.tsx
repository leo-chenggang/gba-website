'use client'

import { useState } from 'react'
import type { ContentBlock, CalloutTone } from '@/lib/contentBlocks'

const BLOCK_TYPES: { type: ContentBlock['type']; label: string; icon: string }[] = [
  { type: 'h2', label: '二级标题 H2', icon: 'H2' },
  { type: 'h3', label: '三级标题 H3', icon: 'H3' },
  { type: 'paragraph', label: '富文本段落', icon: '¶' },
  { type: 'image', label: '单图（图注/图源）', icon: '🖼' },
  { type: 'gallery', label: '多图画廊', icon: '🖼🖼' },
  { type: 'callout', label: '提示/警示框', icon: '⚠' },
  { type: 'quote', label: '专家引语卡', icon: '❝' },
  { type: 'table', label: '医学对比表格', icon: '⊞' },
  { type: 'timeline', label: '步骤/时间轴', icon: '↕' },
  { type: 'faq', label: '折叠问答 FAQ', icon: '?' },
  { type: 'video', label: '视频/音频', icon: '▶' },
  { type: 'package', label: '权益包/单品卡片', icon: '💊' },
  { type: 'references', label: '参考文献', icon: '☰' },
  { type: 'divider', label: '分割线', icon: '—' },
]

function emptyBlock(type: ContentBlock['type']): ContentBlock {
  switch (type) {
    case 'h2': return { type: 'h2', text: '' }
    case 'h3': return { type: 'h3', text: '' }
    case 'paragraph': return { type: 'paragraph', html: '' }
    case 'image': return { type: 'image', url: '', caption: '', source: '', layout: 'full' }
    case 'gallery': return { type: 'gallery', images: [] }
    case 'callout': return { type: 'callout', tone: 'info', title: '', html: '' }
    case 'quote': return { type: 'quote', html: '', author: '', role: '', org: '', avatarUrl: '' }
    case 'table': return { type: 'table', headers: [], rows: [] }
    case 'timeline': return { type: 'timeline', items: [] }
    case 'faq': return { type: 'faq', items: [] }
    case 'video': return { type: 'video', url: '', coverUrl: '', title: '' }
    case 'package': return { type: 'package', targetType: 'PACKAGE', targetId: 0, caption: '' }
    case 'references': return { type: 'references', items: [] }
    case 'divider': return { type: 'divider' }
  }
}

const TYPE_LABEL: Record<string, string> = Object.fromEntries(BLOCK_TYPES.map((b) => [b.type, b.label]))

export default function BlockEditor({ value, onChange }: { value: ContentBlock[]; onChange: (blocks: ContentBlock[]) => void }) {
  const [showMenu, setShowMenu] = useState(false)

  const update = (i: number, patch: Partial<ContentBlock>) => {
    const next = value.map((b, bi) => (bi === i ? { ...b, ...patch } : b))
    onChange(next as ContentBlock[])
  }
  const move = (i: number, dir: -1 | 1) => {
    const j = i + dir
    if (j < 0 || j >= value.length) return
    const next = [...value]
    ;[next[i], next[j]] = [next[j], next[i]]
    onChange(next)
  }
  const remove = (i: number) => onChange(value.filter((_, bi) => bi !== i))
  const add = (type: ContentBlock['type']) => {
    onChange([...value, emptyBlock(type)])
    setShowMenu(false)
  }

  return (
    <div className="space-y-3">
      {value.length === 0 && (
        <div className="text-center text-gray-400 py-8 border-2 border-dashed border-gray-200 rounded-xl">
          暂无内容块，点击下方「添加内容块」开始编辑
        </div>
      )}

      {value.map((b, i) => (
        <div key={i} className="border border-gray-200 rounded-xl p-3 bg-white">
          <div className="flex items-center gap-2 mb-2">
            <span className="px-2 py-0.5 bg-[#F4F7FB] text-clinical-navy text-xs font-bold rounded">{TYPE_LABEL[b.type] || b.type}</span>
            <div className="ml-auto flex gap-1">
              <button type="button" onClick={() => move(i, -1)} className="px-2 py-1 text-xs text-gray-500 hover:bg-gray-100 rounded" title="上移">↑</button>
              <button type="button" onClick={() => move(i, 1)} className="px-2 py-1 text-xs text-gray-500 hover:bg-gray-100 rounded" title="下移">↓</button>
              <button type="button" onClick={() => remove(i)} className="px-2 py-1 text-xs text-red-500 hover:bg-red-50 rounded" title="删除">✕</button>
            </div>
          </div>
          <BlockFields block={b} onChange={(patch) => update(i, patch)} />
          {/* 块级审校批注 */}
          <div className="mt-2 border-t border-orange-100 pt-2">
            <input
              value={b.reviewComment || ''}
              onChange={(e) => update(i, { reviewComment: e.target.value } as Partial<ContentBlock>)}
              placeholder="🩺 审校批注（如：核对剂量、适应症表述，发布前需医学确认）"
              className="w-full px-2 py-1 text-xs border border-orange-200 rounded bg-orange-50/50 focus:outline-none focus:ring-1 focus:ring-orange-300"
            />
          </div>
        </div>
      ))}

      {/* 添加块菜单 */}
      <div className="relative">
        <button type="button" onClick={() => setShowMenu(!showMenu)} className="w-full py-2.5 border-2 border-dashed border-clinical-teal/40 text-clinical-teal text-sm font-semibold rounded-xl hover:bg-[#F0F9F8] transition-colors">
          + 添加内容块
        </button>
        {showMenu && (
          <div className="absolute z-20 left-0 right-0 bottom-full mb-1 bg-white border border-gray-200 rounded-xl shadow-xl p-2 grid grid-cols-2 gap-1 max-h-72 overflow-y-auto">
            {BLOCK_TYPES.map((t) => (
              <button key={t.type} type="button" onClick={() => add(t.type)} className="flex items-center gap-2 px-3 py-2 text-sm text-gray-700 hover:bg-[#F0F9F8] rounded-lg text-left">
                <span className="w-6 text-center">{t.icon}</span> {t.label}
              </button>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <label className="block mb-2">
      <span className="block text-xs font-medium text-gray-500 mb-1">{label}</span>
      {children}
    </label>
  )
}

const inputCls = 'w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-clinical-teal'

// 行分隔文本 → 结构化（用于 gallery/timeline/faq/references）
function linesToItems(text: string): { [k: string]: string }[] {
  return text.split('\n').filter((l) => l.trim()).map((l) => {
    const [first, ...rest] = l.split('|')
    return { label: first.trim(), url: rest.join('|').trim() }
  })
}

function BlockFields({ block, onChange }: { block: ContentBlock; onChange: (patch: Partial<ContentBlock>) => void }) {
  switch (block.type) {
    case 'h2':
    case 'h3':
      return <Field label="标题文本"><input className={inputCls} value={block.text} onChange={(e) => onChange({ text: e.target.value })} /></Field>
    case 'paragraph':
      return <Field label="富文本（支持 <b>加粗</b> <i>斜体</i> <mark>高亮</mark> <a>链接</a> <ul><li>列表</li></ul>）"><textarea rows={3} className={inputCls} value={block.html} onChange={(e) => onChange({ html: e.target.value })} /></Field>
    case 'image':
      return (
        <div className="grid grid-cols-2 gap-2">
          <Field label="图片 URL"><input className={inputCls} value={block.url} onChange={(e) => onChange({ url: e.target.value })} /></Field>
          <Field label="布局"><select className={inputCls} value={block.layout || 'full'} onChange={(e) => onChange({ layout: e.target.value as 'full' | 'center' | 'half' })}><option value="full">通栏</option><option value="center">居中</option><option value="half">半宽</option></select></Field>
          <Field label="图注"><input className={inputCls} value={block.caption || ''} onChange={(e) => onChange({ caption: e.target.value })} /></Field>
          <Field label="图片来源"><input className={inputCls} value={block.source || ''} onChange={(e) => onChange({ source: e.target.value })} /></Field>
        </div>
      )
    case 'gallery':
      return <Field label="图片列表（每行一个：URL|图注）"><textarea rows={3} className={inputCls} value={block.images.map((im) => `${im.url}|${im.caption || ''}`).join('\n')} onChange={(e) => onChange({ images: e.target.value.split('\n').filter((l) => l.trim()).map((l) => { const [u, ...c] = l.split('|'); return { url: u.trim(), caption: c.join('|').trim() } }) })} /></Field>
    case 'callout':
      return (
        <div className="grid grid-cols-2 gap-2">
          <Field label="语义级别"><select className={inputCls} value={block.tone} onChange={(e) => onChange({ tone: e.target.value as CalloutTone })}><option value="info">科普要点（蓝）</option><option value="warning">用药提醒（橙）</option><option value="danger">就医红线（红）</option></select></Field>
          <Field label="标题"><input className={inputCls} value={block.title || ''} onChange={(e) => onChange({ title: e.target.value })} /></Field>
          <div className="col-span-2"><Field label="内容"><textarea rows={2} className={inputCls} value={block.html} onChange={(e) => onChange({ html: e.target.value })} /></Field></div>
        </div>
      )
    case 'quote':
      return (
        <div className="grid grid-cols-2 gap-2">
          <div className="col-span-2"><Field label="引语内容"><textarea rows={2} className={inputCls} value={block.html} onChange={(e) => onChange({ html: e.target.value })} /></Field></div>
          <Field label="姓名"><input className={inputCls} value={block.author || ''} onChange={(e) => onChange({ author: e.target.value })} /></Field>
          <Field label="头衔"><input className={inputCls} value={block.role || ''} onChange={(e) => onChange({ role: e.target.value })} /></Field>
          <Field label="机构"><input className={inputCls} value={block.org || ''} onChange={(e) => onChange({ org: e.target.value })} /></Field>
          <Field label="头像 URL"><input className={inputCls} value={block.avatarUrl || ''} onChange={(e) => onChange({ avatarUrl: e.target.value })} /></Field>
        </div>
      )
    case 'table':
      return (
        <div className="grid grid-cols-2 gap-2">
          <Field label="表头（逗号分隔）"><input className={inputCls} value={block.headers.join(',')} onChange={(e) => onChange({ headers: e.target.value.split(/[,，]/).map((s) => s.trim()) })} /></Field>
          <Field label="行（每行逗号分隔，一行一条）"><textarea rows={3} className={inputCls} value={block.rows.map((r) => r.join(',')).join('\n')} onChange={(e) => onChange({ rows: e.target.value.split('\n').filter((l) => l.trim()).map((l) => l.split(/[,，]/).map((s) => s.trim())) })} /></Field>
        </div>
      )
    case 'timeline':
      return <Field label="节点（每行：标题|时间|内容）"><textarea rows={3} className={inputCls} value={block.items.map((it) => `${it.title}|${it.time || ''}|${it.text}`).join('\n')} onChange={(e) => onChange({ items: e.target.value.split('\n').filter((l) => l.trim()).map((l) => { const [t, ti, ...x] = l.split('|'); return { title: t.trim(), time: ti.trim(), text: x.join('|').trim() } }) })} /></Field>
    case 'faq':
      return <Field label="问答（每行：问题|答案）"><textarea rows={4} className={inputCls} value={block.items.map((it) => `${it.q}|${it.a}`).join('\n')} onChange={(e) => onChange({ items: e.target.value.split('\n').filter((l) => l.trim()).map((l) => { const [q, ...a] = l.split('|'); return { q: q.trim(), a: a.join('|').trim() } }) })} /></Field>
    case 'video':
      return (
        <div className="grid grid-cols-2 gap-2">
          <Field label="视频 URL"><input className={inputCls} value={block.url} onChange={(e) => onChange({ url: e.target.value })} /></Field>
          <Field label="标题"><input className={inputCls} value={block.title || ''} onChange={(e) => onChange({ title: e.target.value })} /></Field>
          <Field label="封面 URL"><input className={inputCls} value={block.coverUrl || ''} onChange={(e) => onChange({ coverUrl: e.target.value })} /></Field>
        </div>
      )
    case 'package':
      return (
        <div className="grid grid-cols-2 gap-2">
          <Field label="类型"><select className={inputCls} value={block.targetType} onChange={(e) => onChange({ targetType: e.target.value as 'PACKAGE' | 'PRODUCT' })}><option value="PACKAGE">权益包</option><option value="PRODUCT">单品</option></select></Field>
          <Field label="目标 ID（权益包 SKU id）"><input type="number" className={inputCls} value={block.targetId || ''} onChange={(e) => onChange({ targetId: Number(e.target.value) })} /></Field>
          <div className="col-span-2"><Field label="说明（选填）"><input className={inputCls} value={block.caption || ''} onChange={(e) => onChange({ caption: e.target.value })} /></Field></div>
        </div>
      )
    case 'references':
      return <Field label="参考文献（每行：标签|URL）"><textarea rows={3} className={inputCls} value={block.items.map((it) => `${it.label}|${it.url || ''}`).join('\n')} onChange={(e) => onChange({ items: e.target.value.split('\n').filter((l) => l.trim()).map((l) => { const [label, ...u] = l.split('|'); return { label: label.trim(), url: u.join('|').trim() || undefined } }) })} /></Field>
    case 'divider':
      return <p className="text-xs text-gray-400">视觉分割线</p>
    default:
      return null
  }
}
