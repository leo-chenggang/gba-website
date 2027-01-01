'use client'

import { useEffect } from 'react'
import { usePathname } from 'next/navigation'

interface LockState {
  count: number
  scrollY: number
  prevStyles: {
    overflow: string
    position: string
    top: string
    left: string
    right: string
    width: string
    paddingRight: string
    overscrollBehavior: string
  } | null
  htmlOverscroll: string
}

const state: LockState = {
  count: 0,
  scrollY: 0,
  prevStyles: null,
  htmlOverscroll: '',
}

function acquireLock() {
  if (typeof window === 'undefined') return
  const body = document.body
  const html = document.documentElement

  if (state.count === 0) {
    state.scrollY = window.scrollY
    const scrollbarWidth = Math.max(0, window.innerWidth - html.clientWidth)

    state.prevStyles = {
      overflow: body.style.overflow,
      position: body.style.position,
      top: body.style.top,
      left: body.style.left,
      right: body.style.right,
      width: body.style.width,
      paddingRight: body.style.paddingRight,
      overscrollBehavior: body.style.overscrollBehavior,
    }
    state.htmlOverscroll = html.style.overscrollBehavior

    if (scrollbarWidth > 0) {
      const computedPadRight = parseFloat(window.getComputedStyle(body).paddingRight || '0')
      body.style.paddingRight = `${computedPadRight + scrollbarWidth}px`
    }

    html.style.overscrollBehavior = 'none'
    body.style.overscrollBehavior = 'none'
    body.style.overflow = 'hidden'
    body.style.position = 'fixed'
    body.style.top = `-${state.scrollY}px`
    body.style.left = '0'
    body.style.right = '0'
    body.style.width = '100%'
  }
  state.count += 1
}

function releaseLock(restoreScrollPosition = true) {
  if (typeof window === 'undefined' || state.count === 0) return
  state.count -= 1
  if (state.count > 0 || !state.prevStyles) return

  const body = document.body
  const html = document.documentElement
  const savedScrollY = state.scrollY
  const prev = state.prevStyles

  body.style.overflow = prev.overflow
  body.style.position = prev.position
  body.style.top = prev.top
  body.style.left = prev.left
  body.style.right = prev.right
  body.style.width = prev.width
  body.style.paddingRight = prev.paddingRight
  body.style.overscrollBehavior = prev.overscrollBehavior
  html.style.overscrollBehavior = state.htmlOverscroll
  state.prevStyles = null

  if (restoreScrollPosition) {
    window.scrollTo({ top: savedScrollY, behavior: 'instant' as ScrollBehavior })
  }
}

// FIX_03 §4.1 Bug3：跨浏览器 body 滚动锁定（iOS position:fixed 锁 + 滚动复原 + 引用计数 + 滚动条补偿）
export function useBodyScrollLock(locked: boolean) {
  const pathname = usePathname()

  useEffect(() => {
    if (!locked) return
    acquireLock()
    return () => releaseLock(true)
  }, [locked])

  useEffect(() => {
    return () => {
      if (state.count > 0) {
        state.count = 1
        releaseLock(false)
      }
    }
  }, [pathname])
}
