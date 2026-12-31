import { describe, it, expect } from 'vitest'
import { safeFetch } from '@/lib/security/safe-fetch'
import { sanitizeHtml } from '@/lib/sanitize'
import { detectFileType } from '@/lib/security/magic-bytes'
import { assertStrongPassword } from '@/lib/auth/password'
import { AppError } from '@/lib/errors'

// 安全回归测试（11 §六）— 2~5 纯单元用例；用例 1（未登录 401）由 cypress e2e 覆盖
describe('安全回归测试（11 §六）', () => {
  it('safeFetch 阻断 4 类 SSRF 恶意目标', async () => {
    const hosts = new Set(['mp.weixin.qq.com'])
    const evil = [
      'https://evil.example/?x=mp.weixin.qq.com',          // 查询参数伪造域名
      'https://mp.weixin.qq.com.evil.example/s/abc',        // 子域后缀伪造
      'https://127.0.0.1:3110/api/health',                  // 本机回环地址
      'https://169.254.169.254/latest/meta-data/',          // 云元数据内网地址
    ]
    for (const url of evil) {
      await expect(safeFetch(url, { allowedHosts: hosts })).rejects.toMatchObject({ code: 'SSRF_BLOCKED' })
    }
  })

  it('sanitizeHtml 过滤 onerror 与 <script>', () => {
    const out = sanitizeHtml('<p>ok</p><img src=x onerror=alert(1)><script>alert(2)</script>')
    expect(out).not.toContain('onerror')
    expect(out).not.toContain('<script')
  })

  it('detectFileType 识别 SVG 为 unknown（非图片）', () => {
    expect(detectFileType(Buffer.from('<svg></svg>'))).toBe('unknown')
  })

  it('assertStrongPassword 拒绝弱密码 Pharm@2026', () => {
    try {
      assertStrongPassword('Pharm@2026')
      throw new Error('未按预期抛出 VALIDATION_ERROR')
    } catch (e) {
      expect((e as AppError).code).toBe('VALIDATION_ERROR')
    }
  })
})
