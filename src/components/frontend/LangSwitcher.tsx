'use client'

import { useEffect, useState } from 'react'

// 简繁一键切换（对齐设计方案 §3.2）：opencc-js 客户端转换 + localStorage 持久化
// 默认简体，切换繁体用 opencc cn→tw 转换正文文本；切回简体 reload 恢复
export default function LangSwitcher() {
  const [lang, setLang] = useState<'zh-CN' | 'zh-TW'>('zh-CN')

  useEffect(() => {
    const saved = localStorage.getItem('rights-lang')
    if (saved === 'zh-TW') {
      setLang('zh-TW')
      applyTw()
    }
  }, [])

  const applyTw = async () => {
    try {
      const mod = await import('opencc-js')
      const OpenCC = mod.default || mod
      const conv = OpenCC.Converter({ from: 'cn', to: 'tw' })
      const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT)
      const nodes: Text[] = []
      while (walker.nextNode()) nodes.push(walker.currentNode as Text)
      nodes.forEach((n) => { n.nodeValue = conv(n.nodeValue ?? '') })
    } catch (e) {
      console.error('简繁转换失败', e)
    }
  }

  const toggle = () => {
    if (lang === 'zh-CN') {
      localStorage.setItem('rights-lang', 'zh-TW')
      setLang('zh-TW')
      applyTw()
    } else {
      localStorage.setItem('rights-lang', 'zh-CN')
      window.location.reload()
    }
  }

  return (
    <button
      onClick={toggle}
      title={lang === 'zh-CN' ? '切换繁体中文' : '切换简体中文'}
      className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full border border-white/30 text-white text-xs font-bold hover:bg-white/10 transition-colors"
    >
      <span>文</span>
      <span className="text-[#7fd1cf]">{lang === 'zh-CN' ? 'A' : '繁'}</span>
      <span>{lang === 'zh-CN' ? '简' : '繁'}</span>
    </button>
  )
}
