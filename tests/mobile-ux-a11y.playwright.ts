import { test, expect } from '@playwright/test'

const MOBILE_VIEWPORTS = [
  { width: 375, height: 812, name: '375x812' },
  { width: 390, height: 844, name: '390x844' },
  { width: 500, height: 900, name: '500x900' },
]

for (const vp of MOBILE_VIEWPORTS) {
  test.describe(`Mobile UX & WCAG 2.1 AA (${vp.name})`, () => {
    test.use({ viewport: { width: vp.width, height: vp.height } })

    test('Logo accessible name is unique & no horizontal overflow', async ({ page }) => {
      await page.goto('/')
      const overflow = await page.evaluate(
        () => document.documentElement.scrollWidth - document.documentElement.clientWidth
      )
      expect(overflow).toBe(0)

      const logoLink = page.locator('header a').first()
      await expect(logoLink).toHaveAccessibleName('港壹医')
    })

    test('Soft-Gate allows direct hamburger click; Drawer locks scroll & returns focus', async ({ page }) => {
      await page.goto('/')
      await expect(page.locator('[role="dialog"][aria-modal="true"]')).toHaveCount(0)

      const menuBtn = page.getByRole('button', { name: '打开菜单' })
      await expect(menuBtn).toBeVisible()
      await menuBtn.click()

      const drawer = page.locator('[role="dialog"][aria-modal="true"]')
      await expect(drawer).toBeVisible()

      const lockedStyles = await page.evaluate(() => ({
        overflow: getComputedStyle(document.body).overflow,
        position: getComputedStyle(document.body).position,
        htmlOverscroll: getComputedStyle(document.documentElement).overscrollBehavior,
      }))
      expect(lockedStyles.overflow).toBe('hidden')
      expect(lockedStyles.position).toBe('fixed')
      expect(lockedStyles.htmlOverscroll).toBe('none')

      await page.keyboard.press('Escape')
      await expect(drawer).toBeHidden()
      expect(await page.evaluate(() => getComputedStyle(document.body).overflow)).not.toBe('hidden')
      await expect(menuBtn).toBeFocused()
    })

    test('Hard-Gate close button meets 44x44px touch target', async ({ page }) => {
      await page.goto('/partner')
      const modal = page.locator('[role="dialog"][aria-modal="true"]')
      if ((await modal.count()) === 0) return

      const closeBtn = modal.getByRole('button', { name: /关闭|Close/i })
      const box = await closeBtn.boundingBox()
      expect(box).not.toBeNull()
      expect(box!.width).toBeGreaterThanOrEqual(44)
      expect(box!.height).toBeGreaterThanOrEqual(44)
    })
  })
}
