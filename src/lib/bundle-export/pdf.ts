import type { Browser } from 'playwright-core'
import { renderBundlePdfHtml } from './pdf-html'
import type { OrderExportSnapshot } from './build-snapshot'

// ════════════════════════════════════════════════════════════════
// P2_08 PDF 生成引擎（playwright-core + 系统 Chromium）
// 单例 Browser + 每请求独立 context + 并发信号量 + SSRF 外链拦截 + 看门狗
// ════════════════════════════════════════════════════════════════

const MAX_CONCURRENT_PDF = Number(process.env.MAX_CONCURRENT_PDF || 2)
const MAX_RENDERS_BEFORE_RESTART = 50

let browserPromise: Promise<Browser> | null = null
let renderCount = 0
let active = 0
const queue: Array<() => void> = []

async function getBrowser(): Promise<Browser> {
  if (!browserPromise) {
    // 延迟 require 避免 Edge/无浏览器环境 import 失败
    const { chromium } = await import('playwright-core')
    browserPromise = chromium
      .launch({
        channel: process.env.PDF_CHROMIUM_CHANNEL || 'chrome', // 本机连系统 Chrome；生产设 executablePath
        executablePath: process.env.PDF_CHROMIUM_PATH || undefined,
        headless: true,
        args: ['--no-sandbox', '--disable-dev-shm-usage'],
      })
      .catch((err) => {
        browserPromise = null
        throw err
      })
  }
  return browserPromise
}

async function acquire(): Promise<void> {
  if (active < MAX_CONCURRENT_PDF) {
    active++
    return
  }
  await new Promise<void>((resolve) => queue.push(resolve))
  active++
}

function release(): void {
  active--
  const next = queue.shift()
  if (next) next()
}

export async function generateBundlePdf(snap: OrderExportSnapshot): Promise<Buffer> {
  // 排队超时 5s → 503 EXPORT_BUSY
  await Promise.race([
    acquire(),
    new Promise((_, rej) =>
      setTimeout(() => rej(new Error('EXPORT_BUSY')), 5000)
    ),
  ])

  const browser = await getBrowser()
  const context = await browser.newContext()
  try {
    // SSRF / 外链拦截：仅放行 data: 与 about:blank
    await context.route('**/*', (route) => {
      const url = route.request().url()
      if (url.startsWith('data:') || url === 'about:blank') return route.continue()
      return route.abort()
    })

    const page = await context.newPage()
    const html = renderBundlePdfHtml(snap)
    await page.setContent(html, { waitUntil: 'networkidle', timeout: 8000 })
    await page.evaluate(() => document.fonts.ready)

    const pdf = await page.pdf({
      format: 'A4',
      printBackground: true,
      displayHeaderFooter: true,
      headerTemplate: '<div></div>',
      footerTemplate: `<div style="width:100%;font-size:8px;color:#708288;text-align:center;padding:0 10mm;">${snap.orderRefNo} · 第 <span class="pageNumber"></span> / <span class="totalPages"></span> 页</div>`,
      margin: { top: '12mm', bottom: '16mm', left: '10mm', right: '10mm' },
    })

    renderCount++
    if (renderCount >= MAX_RENDERS_BEFORE_RESTART) {
      renderCount = 0
      const old = browserPromise
      browserPromise = null
      if (old) void old.then((b) => b.close().catch(() => {}))
    }

    return pdf
  } finally {
    await context.close().catch(() => {})
    release()
  }
}
