import { defineConfig, devices } from '@playwright/test'

// FIX_05 §1.2：本地 Mac 零膨胀复用系统 Chrome，CI 用官方 Playwright 容器镜像
// 生产机（阿里云 8.210.169.251）保持 npm ci --omit=dev 零浏览器依赖，绝不 npx playwright install
export default defineConfig({
  testDir: './tests',
  testMatch: /.*\.playwright\.ts/,
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 1 : 0,
  workers: process.env.CI ? 1 : undefined,
  reporter: process.env.CI ? [['html', { open: 'never' }], ['github']] : 'list',
  use: {
    baseURL: process.env.E2E_BASE_URL ?? 'https://gbals.hk',
    trace: 'on-first-retry',
    screenshot: 'only-on-failure',
    video: 'retain-on-failure',
    locale: 'zh-CN',
    // 标识探针流量，便于 WAF 放行及分析统计排除真实 UV（FIX_05 §1.3）
    extraHTTPHeaders: {
      'x-e2e-probe': 'gbals-e2e',
    },
  },
  projects: [
    // CI 官方容器内置 Chromium（版本与 @playwright/test 精确锁定一致）
    { name: 'chromium', use: { ...devices['Desktop Chrome'] } },
    // 本地 Mac 复用系统 Chrome（零下载 ~150MB Playwright Chromium）
    { name: 'local-chrome', use: { ...devices['Desktop Chrome'], channel: 'chrome' } },
  ],
})
