'use client'

import { useState } from 'react'
import SocialIcon from './SocialIcon'

interface SocialLink {
  id: number
  type: string
  name: string
  url: string | null
  account: string | null
}

// 社交媒体链接客户端组件（处理点击交互：url 跳转 + 微信复制）
export default function SocialLinks({ links, variant = 'footer' }: { links: SocialLink[]; variant?: 'footer' | 'contact' }) {
  const [copied, setCopied] = useState<string | null>(null)

  const handleClick = async (s: SocialLink) => {
    // 有 URL → 新窗口跳转（LinkedIn/WhatsApp/Facebook 等）
    if (s.url) {
      window.open(s.url, '_blank', 'noopener,noreferrer')
      return
    }
    // 微信（无 URL，有账号）→ 复制微信号
    if (s.type === 'wechat' && s.account) {
      try {
        await navigator.clipboard.writeText(s.account)
        setCopied(s.name)
        setTimeout(() => setCopied(null), 2000)
      } catch {
        // 剪贴板失败（非 HTTPS 或权限），降级为提示
        setCopied(s.account)
        setTimeout(() => setCopied(null), 2000)
      }
    }
  }

  const canClick = (s: SocialLink) => !!s.url || (s.type === 'wechat' && !!s.account)

  if (variant === 'contact') {
    return (
      <div className="flex flex-wrap gap-3">
        {links.map((s) => (
          <button
            key={s.id}
            onClick={() => handleClick(s)}
            disabled={!canClick(s)}
            className="flex items-center gap-2 px-3 py-2 rounded-lg border border-gray-100 hover:border-gray-200 hover:bg-gray-50 transition-colors disabled:opacity-50 disabled:cursor-default"
          >
            <SocialIcon type={s.type} className="w-4 h-4 text-[#1B6CA8]" />
            <span className="text-xs text-gray-600">{copied === s.name ? '✓ 已复制' : s.name}</span>
          </button>
        ))}
      </div>
    )
  }

  // footer 圆形图标
  return (
    <div className="flex flex-wrap gap-2.5">
      {links.map((s) => (
        <button
          key={s.id}
          onClick={() => handleClick(s)}
          disabled={!canClick(s)}
          title={copied === s.name ? '已复制' : s.name}
          className="relative flex items-center justify-center w-9 h-9 rounded-full bg-white/10 hover:bg-white/20 transition-colors cursor-pointer disabled:cursor-default disabled:opacity-60"
        >
          <SocialIcon type={s.type} className="w-4 h-4" />
          {copied === s.name && (
            <span className="absolute -top-9 left-1/2 -translate-x-1/2 bg-black/85 text-white text-xs px-2 py-1 rounded whitespace-nowrap z-10">
              ✓ 已复制微信号
            </span>
          )}
        </button>
      ))}
    </div>
  )
}
