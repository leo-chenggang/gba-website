import { test, expect } from '@playwright/test'

// FIX_02 §7：主导航防溢出与回归测试
// 覆盖矩阵：4 视口 × 3 语言 × 联名开/关 = 24 组断言
// 运行前提：安装 @playwright/test（npm i -D @playwright/test && npx playwright install chromium）

const VIEWPORTS = [
  { width: 1024, height: 768 },
  { width: 1200, height: 800 },
  { width: 1280, height: 720 },
  { width: 1440, height: 900 },
] as const

const LOCALES = ['zh-CN', 'zh-HK', 'en'] as const
const COBRAND_STATES = [
  { name: 'off', query: '' },
  { name: 'on', query: '?preview_cobrand=1' },
] as const

for (const vp of VIEWPORTS) {
  for (const locale of LOCALES) {
    for (const cb of COBRAND_STATES) {
      test(`Navbar zero-overflow & single-line | ${vp.width}px | ${locale} | cobrand=${cb.name}`, async ({ page }) => {
        await page.setViewportSize(vp)
        await page.goto(`/${locale === 'zh-CN' ? '' : locale}${cb.query}`, { waitUntil: 'networkidle' })

        const header = page.locator('header').first()
        await expect(header).toBeVisible()

        // 1. 页面整体无横向滚动溢出
        const overflow = await page.evaluate(() => ({
          scrollWidth: document.documentElement.scrollWidth,
          clientWidth: document.documentElement.clientWidth,
        }))
        expect(overflow.scrollWidth).toBeLessThanOrEqual(overflow.clientWidth)

        // 2. Top Ribbon 恒定 32px + Main Bar 恒定 64px（header 总高 <= 97px，允许 1px border）
        const box = await header.boundingBox()
        expect(box?.height).toBeLessThanOrEqual(97)

        // 3. 主导航 5 个顶级项单行显示且不超出 header 右边界
        const navItems = header.locator('nav a, nav button').first().locator('xpath=..')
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

        // 4. 联名态验证 Popover 交互与 Escape 归还焦点
        if (cb.name === 'on') {
          const badge = page.getByTestId('cobrand-badge')
          await expect(badge).toBeVisible()
          await badge.click()
          await expect(page.locator('#cobrand-popover')).toBeVisible()
          await page.keyboard.press('Escape')
          await expect(page.locator('#cobrand-popover')).toBeHidden()
          await expect(badge).toBeFocused()
        }
      })
    }
  }
}
