'use client'

// Banner 横向并列轮播墙（对齐 Swiper 核心能力，纯 CSS scroll-snap 零依赖实现）
// 能力对标最 popular 轮播方案：响应式 slidesPerView（手机 1 / 平板 2 / 电脑 3）
// + 数量少并列不滚动 + 数量多横向滚动 + 指示点 + 自动播放 + reduced-motion 降级 + 触摸滑动

import { useEffect, useRef, useState, useCallback } from 'react'
import Link from 'next/link'
import { ChevronLeft, ChevronRight } from 'lucide-react'

interface Banner {
  id: number
  title: string
  subtitle: string | null
  imageUrl: string | null
  linkUrl: string | null
}

export default function BannerCarousel({ banners }: { banners: Banner[] }) {
  const scrollRef = useRef<HTMLDivElement>(null)
  const [active, setActive] = useState(0)
  const [canScroll, setCanScroll] = useState(false)
  const [isHovering, setIsHovering] = useState(false)

  // 检测是否超屏可滚动（内容宽度 > 容器宽度）
  const checkOverflow = useCallback(() => {
    const el = scrollRef.current
    if (!el) return
    setCanScroll(el.scrollWidth > el.clientWidth + 12)
  }, [])

  useEffect(() => {
    checkOverflow()
    window.addEventListener('resize', checkOverflow)
    return () => window.removeEventListener('resize', checkOverflow)
  }, [checkOverflow, banners.length])

  // 监听滚动，更新指示点
  const handleScroll = () => {
    const el = scrollRef.current
    if (!el || el.children.length === 0) return
    // 用每张 slide 的 offsetLeft 计算当前激活项（offsetLeft 含 gap 偏移，精确）
    const scrollPos = el.scrollLeft + el.clientWidth / 2
    let idx = 0
    for (let i = 0; i < el.children.length; i++) {
      const child = el.children[i] as HTMLElement
      if (child.offsetLeft <= scrollPos) idx = i
    }
    setActive(Math.min(idx, banners.length - 1))
  }

  // 自动播放（可滚动 + 多张 + 非 reduced-motion + 非悬停暂停）
  useEffect(() => {
    if (!canScroll || banners.length <= 1 || isHovering) return
    if (typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const timer = setInterval(() => {
      const el = scrollRef.current
      if (!el || el.children.length === 0) return
      const next = (active + 1) % banners.length
      const target = next === 0 ? 0 : (el.children[next] as HTMLElement).offsetLeft
      el.scrollTo({ left: target, behavior: 'smooth' })
    }, 4000)
    return () => clearInterval(timer)
  }, [canScroll, banners.length, active, isHovering])

  // 手动箭头（一次滚动一屏）
  const scrollByStep = (dir: number) => {
    const el = scrollRef.current
    if (!el) return
    const step = el.clientWidth
    el.scrollBy({ left: dir * step, behavior: 'smooth' })
  }

  const scrollToIndex = (i: number) => {
    const el = scrollRef.current
    if (!el) return
    el.scrollTo({ left: (el.children[i] as HTMLElement).offsetLeft, behavior: 'smooth' })
  }

  return (
    <div
      className="relative"
      onMouseEnter={() => setIsHovering(true)}
      onMouseLeave={() => setIsHovering(false)}
    >
      {/* 滚动容器：横向 scroll-snap（键盘可聚焦 + 无障碍语义） */}
      <div
        ref={scrollRef}
        onScroll={handleScroll}
        tabIndex={0}
        role="region"
        aria-roledescription="carousel"
        aria-label="Banner 轮播"
        onKeyDown={(e) => {
          if (e.key === 'ArrowLeft') { e.preventDefault(); scrollByStep(-1) }
          if (e.key === 'ArrowRight') { e.preventDefault(); scrollByStep(1) }
        }}
        className="flex gap-6 overflow-x-auto snap-x snap-mandatory scrollbar-hide px-4 sm:px-6 lg:px-8 focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand-gold)] rounded-lg"
      >
        {banners.map((b) => (
          <BannerCard key={b.id} banner={b} />
        ))}
      </div>

      {/* 左右箭头（可滚动时显示，hover 显现） */}
      {canScroll && (
        <>
          <button
            onClick={() => scrollByStep(-1)}
            aria-label="上一个"
            className="absolute left-0 top-1/2 -translate-y-1/2 z-10 w-9 h-9 rounded-full bg-white/90 shadow-md flex items-center justify-center text-[var(--brand-navy)] hover:bg-white transition-colors"
          >
            <ChevronLeft className="w-5 h-5" />
          </button>
          <button
            onClick={() => scrollByStep(1)}
            aria-label="下一个"
            className="absolute right-0 top-1/2 -translate-y-1/2 z-10 w-9 h-9 rounded-full bg-white/90 shadow-md flex items-center justify-center text-[var(--brand-navy)] hover:bg-white transition-colors"
          >
            <ChevronRight className="w-5 h-5" />
          </button>
        </>
      )}

      {/* 指示点（可滚动 + 多张时显示） */}
      {canScroll && banners.length > 1 && (
        <div className="flex justify-center gap-2 mt-4">
          {banners.map((_, i) => (
            <button
              key={i}
              onClick={() => scrollToIndex(i)}
              aria-label={`第 ${i + 1} 张`}
              className={`h-2 rounded-full transition-all duration-300 ${i === active ? 'w-6 bg-[var(--brand-navy)]' : 'w-2 bg-gray-300 hover:bg-gray-400'}`}
            />
          ))}
        </div>
      )}
    </div>
  )
}

// 单张 Banner 卡片（宽度统一只放外层 wrapper，内层占满——修复「加链接后双重宽度嵌套变窄」）
function BannerCard({ banner }: { banner: Banner }) {
  const inner = (
    <div className="bg-white rounded-2xl overflow-hidden border border-gray-100 shadow-sm group-hover:shadow-lg transition-shadow h-full flex flex-col">
      {/* 图片区：完整显示（object-contain 不裁剪），留白浅灰背景 */}
      <div className="relative w-full h-44 sm:h-48 bg-gray-50 flex items-center justify-center overflow-hidden">
        {banner.imageUrl ? (
          <img
            loading="lazy"
            decoding="async"
            src={banner.imageUrl}
            alt={banner.title}
            className="w-full h-full object-contain transition-transform duration-500 group-hover:scale-105"
          />
        ) : (
          <div className="w-full h-full bg-gradient-to-br from-[var(--brand-navy)] to-brand-navy-soft" />
        )}
      </div>
      {/* 文字区：图片下方分开显示（不遮挡图片） */}
      <div className="p-5 flex-1">
        <h3 className="text-[var(--brand-navy)] font-bold text-lg leading-snug">{banner.title}</h3>
        {banner.subtitle && (
          <p className="text-gray-500 text-sm mt-1.5 leading-relaxed">{banner.subtitle}</p>
        )}
      </div>
    </div>
  )

  // 宽度类统一放外层 wrapper（无论有无链接），内层 w-full 占满，杜绝双重嵌套
  const wrapperClass = 'snap-start shrink-0 w-full sm:w-[calc(50%-12px)] lg:w-[calc(33.333%-16px)] group'

  // 有链接则整卡可点（外链规范化 + 站内/站外区分）
  if (banner.linkUrl) {
    const href = banner.linkUrl
    const isExternal = href.startsWith('http://') || href.startsWith('https://')
    return isExternal ? (
      <a href={href} target="_blank" rel="noopener noreferrer" className={wrapperClass}>
        {inner}
      </a>
    ) : (
      <Link href={href} className={wrapperClass}>
        {inner}
      </Link>
    )
  }

  return <div className={wrapperClass}>{inner}</div>
}
