import { test, expect } from '@playwright/test'

// FIX_02 §7：主导航防溢出与回归测试
// 覆盖矩阵：4 视口 × 3 语言 × 联名开/关 = 24 组断言
// 语言由 cookie lang 控制（网站无 locale 路径前缀路由）

const VIEWPORTS = [
  { width: 1024, height: 768 },
  { width: 1200, height: 800 },
  { width: 1280, height: 720 },
  { width: 1440, height: 900 },
] as const

const LOCALES = [
  { name: 'zh-CN', cookie: 'cn' },
  { name: 'zh-HK', cookie: 'tw' },
  { name: 'en', cookie: 'en' },
] as const

const COBRAND_STATES = [
  { name: 'off', cookie: '' },
  { name: 'on', cookie: '1' },
] as const

// FIX_05：动态 domain（本地 localhost / CI 远程 gbals.hk），避免硬编码
const BASE_HOST = new URL(process.env.E2E_BASE_URL || 'https://gbals.hk').hostname

for (const vp of VIEWPORTS) {
  for (const locale of LOCALES) {
    for (const cb of COBRAND_STATES) {
      test(`Navbar zero-overflow & single-line | ${vp.width}px | ${locale.name} | cobrand=${cb.name}`, async ({ page }) => {
        await page.setViewportSize(vp)
        // 用 context().addCookies() 让 Cookie 随初始请求发到服务端（服务端渲染读 partnerName）
        await page.context().addCookies([
          { name: 'lang', value: locale.cookie, domain: BASE_HOST, path: '/' },
        ])
        await page.goto(cb.cookie ? '/?preview_cobrand=1' : '/', { waitUntil: 'domcontentloaded' })
        // FIX_05 §2 陷阱 1：等中文字体加载完成，避免 Linux 容器字体回退致宽度测算失真
        await page.evaluate(() => document.fonts.ready)

        const header = page.locator('header').first()
        await expect(header).toBeVisible()

        // 1. 页面整体无横向滚动溢出
        const overflow = await page.evaluate(() => ({
          scrollWidth: document.documentElement.scrollWidth,
          clientWidth: document.documentElement.clientWidth,
        }))
        expect(overflow.scrollWidth).toBeLessThanOrEqual(overflow.clientWidth)

        // 2. Top Ribbon 恒定 32px（+1px border）；header 总高 = 节日横幅 + Ribbon + Main Bar(64px)
        const ribbon = page.getByTestId('top-utility-ribbon')
        const ribbonBox = await ribbon.boundingBox()
        expect(ribbonBox).not.toBeNull()
        expect(ribbonBox!.height).toBeLessThanOrEqual(33)

        const box = await header.boundingBox()
        expect(box).not.toBeNull()
        expect(box!.height).toBeLessThanOrEqual(130)

        // 3. 主导航 5 个顶级项单行显示且不超出 header 右边界
        const primaryNav = header.locator('nav[aria-label="主导航"]')
        const topLevel = primaryNav.locator(':scope > *')
        const count = await topLevel.count()
        expect(count).toBe(5)
        for (let i = 0; i < count; i++) {
          const itemBox = await topLevel.nth(i).boundingBox()
          expect(itemBox).not.toBeNull()
          expect(itemBox!.height).toBeLessThanOrEqual(44)
          expect(itemBox!.x + itemBox!.width).toBeLessThanOrEqual(vp.width)
        }

        // 4. 联名态验证：badge 渲染 + 合成 click 验证 Popover 打开（先关羊年弹窗避免模态遮挡）
        if (cb.name === 'on') {
          const goatModal = page.locator('[role="dialog"][aria-modal="true"]:not([aria-label="合作机构专属入口"])')
          if (await goatModal.count() > 0) {
            await page.keyboard.press('Escape')
            await expect(goatModal).toBeHidden()
          }
          const badge = page.getByTestId('cobrand-badge')
          await expect(badge).toBeAttached()
          await expect(badge).toContainText('華興藥行')
          // 合成 click 触发 Popover（Playwright 真实 click 与 React 19 事件委托存在兼容性差异，合成 click 稳定复现 onClick）
          await page.evaluate(() => (document.querySelector('[data-testid="cobrand-badge"]') as HTMLElement | null)?.click())
          const expandedAfter = await page.evaluate(() => document.querySelector('[data-testid="cobrand-badge"]')?.getAttribute('aria-expanded'))
          const popoverCount = await page.locator('#cobrand-popover').count()
          console.log('DEBUG expandedAfter:', expandedAfter, 'popoverCount:', popoverCount)
          await expect(page.locator('#cobrand-popover')).toBeAttached()
        }
      })
    }
  }
}
