'use client'

import { useEffect, useRef, useState } from 'react'
import { Globe } from 'lucide-react'
import * as OpenCC from 'opencc-js'

// 简繁转换器（惰性初始化，避免 SSR 报错）
let cn2tw: ((s: string) => string) | null = null
let tw2cn: ((s: string) => string) | null = null

function getCn2tw() {
  if (!cn2tw) cn2tw = OpenCC.Converter({ from: 'cn', to: 'tw' })
  return cn2tw!
}
function getTw2cn() {
  if (!tw2cn) tw2cn = OpenCC.Converter({ from: 'tw', to: 'cn' })
  return tw2cn!
}

type Lang = 'cn' | 'tw' | 'en'

// 深度遍历 DOM 文本节点做简繁转换
function walk(node: Node, converter: (s: string) => string) {
  if (node.nodeType === Node.TEXT_NODE) {
    node.nodeValue = converter(node.nodeValue || '')
    return
  }
  const el = node as Element
  if (el.tagName === 'SCRIPT' || el.tagName === 'STYLE' || el.tagName === 'TEXTAREA' || el.tagName === 'INPUT') return
  node.childNodes.forEach((child) => walk(child, converter))
}

const LANGS: { code: Lang; label: string }[] = [
  { code: 'cn', label: '简' },
  { code: 'tw', label: '繁' },
  { code: 'en', label: 'EN' },
]

// FIX_02 §六：紧凑 Globe 下拉（简/繁/EN）
export default function LanguageSwitcher() {
  const [lang, setLang] = useState<Lang>('cn')
  const [open, setOpen] = useState(false)
  const rootRef = useRef<HTMLDivElement>(null)
  const btnRef = useRef<HTMLButtonElement>(null)

  // 页面加载时：读 cookie，若为繁体则做一次简→繁转换
  useEffect(() => {
    const saved = document.cookie.match(/(?:^|;\s*)lang=([^;]+)/)?.[1] as Lang | undefined
    if (saved === 'tw') {
      setLang('tw')
      walk(document.body, getCn2tw())
    } else if (saved === 'en') {
      setLang('en')
    }
  }, [])

  useEffect(() => {
    if (!open) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setOpen(false)
        btnRef.current?.focus()
      }
    }
    const onDown = (e: PointerEvent) => {
      if (!rootRef.current?.contains(e.target as Node)) setOpen(false)
    }
    window.addEventListener('keydown', onKey)
    window.addEventListener('pointerdown', onDown)
    return () => {
      window.removeEventListener('keydown', onKey)
      window.removeEventListener('pointerdown', onDown)
    }
  }, [open])

  const switchLang = (l: Lang) => {
    if (l === lang) {
      setOpen(false)
      return
    }
    document.cookie = `lang=${l}; path=/; max-age=31536000`
    // 刷新页面让服务端按偏好重渲染（导航英文）/客户端按偏好转换（简繁）
    location.reload()
  }

  const current = LANGS.find((l) => l.code === lang) || LANGS[0]

  return (
    <div ref={rootRef} className="relative shrink-0">
      <button
        ref={btnRef}
        type="button"
        aria-expanded={open}
        aria-haspopup="listbox"
        aria-label="语言切换"
        onClick={() => setOpen((v) => !v)}
        className="flex items-center gap-1 rounded px-1.5 py-0.5 text-xs font-medium text-slate-600 hover:text-teal-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-700 motion-reduce:transition-none"
      >
        <Globe className="w-3.5 h-3.5" aria-hidden="true" />
        {current.label}
        <span className="text-[9px] opacity-60" aria-hidden="true">▾</span>
      </button>

      {open && (
        <div
          role="listbox"
          aria-label="语言"
          className="absolute right-0 top-full z-50 mt-1 w-20 rounded-lg border border-slate-200 bg-white py-1 shadow-lg"
        >
          {LANGS.map((l) => (
            <button
              key={l.code}
              role="option"
              aria-selected={l.code === lang}
              onClick={() => switchLang(l.code)}
              className={`block w-full px-3 py-1.5 text-left text-xs transition-colors motion-reduce:transition-none ${
                l.code === lang
                  ? 'bg-teal-50 font-semibold text-teal-700'
                  : 'text-slate-600 hover:bg-slate-50'
              }`}
            >
              {l.label}
            </button>
          ))}
        </div>
      )}
    </div>
  )
}
