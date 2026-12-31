import { describe, it, expect } from 'vitest'
import {
  detectUnsafeHtml,
  extractPlaceholders,
  validatePlaceholders,
} from '../src/lib/content/validators'
import { interpolateContent } from '../src/lib/content/interpolate'

describe('P2_07 CMS XSS 输入层拒绝', () => {
  it('拒绝 <script>', () => {
    expect(detectUnsafeHtml('<script>alert(1)</script>')).not.toBeNull()
  })
  it('拒绝 javascript:', () => {
    expect(detectUnsafeHtml('javascript:alert(1)')).not.toBeNull()
  })
  it('拒绝 onerror=', () => {
    expect(detectUnsafeHtml('<img onerror="x">')).not.toBeNull()
  })
  it('拒绝 <iframe>', () => {
    expect(detectUnsafeHtml('<iframe src="x"></iframe>')).not.toBeNull()
  })
  it('放行普通文本与受限 markdown', () => {
    expect(detectUnsafeHtml('这是**正常**文案，含 {{ORG_NAME}}')).toBeNull()
  })
})

describe('P2_07 CMS 占位符白名单校验', () => {
  it('提取全部 {{TOKEN}}', () => {
    expect(extractPlaceholders('{{ORG_NAME}} 与 {{OFFICIAL_CONTACT_PHONE}}')).toEqual([
      'ORG_NAME',
      'OFFICIAL_CONTACT_PHONE',
    ])
  })
  it('不允许的 token 被拒绝', () => {
    const err = validatePlaceholders('{{EVIL}}', ['ORG_NAME'], [])
    expect(err).toEqual({ kind: 'NOT_ALLOWED', token: 'EVIL' })
  })
  it('缺失必填 token 被拒绝', () => {
    const err = validatePlaceholders('无占位符', ['OFFICIAL_CONTACT_PHONE'], ['OFFICIAL_CONTACT_PHONE'])
    expect(err).toEqual({ kind: 'REQUIRED_MISSING', token: 'OFFICIAL_CONTACT_PHONE' })
  })
  it('合法占位符通过', () => {
    expect(
      validatePlaceholders('请致电 {{OFFICIAL_CONTACT_PHONE}}', ['OFFICIAL_CONTACT_PHONE'], ['OFFICIAL_CONTACT_PHONE'])
    ).toBeNull()
  })
})

describe('P2_07 CMS 安全插值', () => {
  it('仅替换白名单 token', () => {
    const out = interpolateContent(
      '{{ORG_NAME}} 电话 {{OFFICIAL_CONTACT_PHONE}}',
      { ORG_NAME: '友邦健康', OFFICIAL_CONTACT_PHONE: '852-12345678' },
      ['ORG_NAME', 'OFFICIAL_CONTACT_PHONE']
    )
    expect(out).toBe('友邦健康 电话 852-12345678')
  })
  it('未提供变量 → 空串', () => {
    const out = interpolateContent('{{ORG_NAME}}', {}, ['ORG_NAME'])
    expect(out).toBe('')
  })
  it('白名单外 token 保留占位不展开', () => {
    const out = interpolateContent('{{EVIL}}', { EVIL: 'x' }, [])
    expect(out).toBe('{{EVIL}}')
  })
})
