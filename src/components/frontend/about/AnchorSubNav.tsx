'use client'

import { useEffect, useState } from 'react'

const ANCHORS = [
  { id: 'who', label: '我们是谁' },
  { id: 'compliance', label: '合规基座' },
  { id: 'founder', label: '创始人' },
  { id: 'flow', label: '服务流程' },
  { id: 'services', label: '权益与生态' },
  { id: 'faq', label: '常见问题' },
]

export default function AnchorSubNav() {
  const [active, setActive] = useState('who')
  const [visible, setVisible] = useState(false)

  useEffect(() => {
    const onScroll = () => {
      // 吸顶：滚过 Hero 后显示
      setVisible(window.scrollY > 360)
      // scroll-spy：当前视口对应的区块
      let current = 'who'
      for (const a of ANCHORS) {
        const el = document.getElementById(a.id)
        if (el && el.getBoundingClientRect().top <= 160) current = a.id
      }
      setActive(current)
    }
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  const scrollTo = (id: string) => {
    const el = document.getElementById(id)
    if (el) {
      const y = el.getBoundingClientRect().top + window.scrollY - 72
      window.scrollTo({ top: y, behavior: 'smooth' })
    }
  }

  return (
    <div className={`sticky top-0 z-40 bg-brand-navy-deep/95 backdrop-blur border-b border-white/10 transition-all duration-300 ${visible ? 'opacity-100' : 'opacity-0 pointer-events-none'}`}>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-2.5 flex gap-1.5 overflow-x-auto scrollbar-hide">
        {ANCHORS.map((a) => (
          <button
            key={a.id}
            onClick={() => scrollTo(a.id)}
            className={`px-4 py-1.5 text-sm rounded-full font-semibold shrink-0 transition-colors ${
              active === a.id
                ? 'bg-clinical-teal-bright text-white'
                : 'text-white/70 hover:text-white hover:bg-white/10'
            }`}
          >
            {a.label}
          </button>
        ))}
      </div>
    </div>
  )
}
