'use client'

import { useEffect, useState } from 'react'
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

export default function LanguageSwitcher() {
  const [lang, setLang] = useState<Lang>('cn')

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

  const switchLang = (l: Lang) => {
    if (l === lang) return
    document.cookie = `lang=${l}; path=/; max-age=31536000`
    // 刷新页面让服务端按偏好重渲染（导航英文）/客户端按偏好转换（简繁）
    location.reload()
  }

  return (
    <div className="flex items-center gap-0.5 border border-gray-200 rounded-lg p-0.5">
      <button
        onClick={() => switchLang('cn')}
        aria-label="简体中文"
        className={`px-2 py-1 text-xs rounded-md transition-colors ${lang === 'cn' ? 'bg-[var(--brand-navy)] text-white font-semibold' : 'text-gray-500 hover:text-[var(--brand-navy)]'}`}
      >
        简
      </button>
      <button
        onClick={() => switchLang('tw')}
        aria-label="繁體中文"
        className={`px-2 py-1 text-xs rounded-md transition-colors ${lang === 'tw' ? 'bg-[var(--brand-navy)] text-white font-semibold' : 'text-gray-500 hover:text-[var(--brand-navy)]'}`}
      >
        繁
      </button>
      <button
        onClick={() => switchLang('en')}
        aria-label="English"
        className={`px-2 py-1 text-xs rounded-md transition-colors ${lang === 'en' ? 'bg-[var(--brand-navy)] text-white font-semibold' : 'text-gray-500 hover:text-[var(--brand-navy)]'}`}
      >
        EN
      </button>
    </div>
  )
}
