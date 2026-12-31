import prisma from '@/lib/prisma'
import { SITE_CONTENT_DEFAULTS } from './defaults'
import {
  detectUnsafeHtml,
  validatePlaceholders,
  toPlaceholderArray,
} from './validators'

// P2_07 CMS 后台公共逻辑：XSS/占位符校验 + 审计写入

export function validateContentValue(
  key: string,
  value: string
): { error: string; code: 'UNSAFE_HTML_DETECTED' | 'VALIDATION_ERROR' } | null {
  const def = SITE_CONTENT_DEFAULTS[key]
  if (!def) return { error: '未注册的文案 Key', code: 'VALIDATION_ERROR' }

  const unsafe = detectUnsafeHtml(value)
  if (unsafe) {
    return { error: `检测到不安全 HTML 片段（${unsafe.name}），已拒绝保存`, code: 'UNSAFE_HTML_DETECTED' }
  }

  const allowed = def.allowedPlaceholders ?? []
  const required = def.requiredPlaceholders ?? []
  const phErr = validatePlaceholders(value, allowed, required)
  if (phErr) {
    if (phErr.kind === 'NOT_ALLOWED') {
      return { error: `占位符 {{${phErr.token}}} 不在允许列表内`, code: 'VALIDATION_ERROR' }
    }
    return { error: `缺少必填占位符 {{${phErr.token}}}`, code: 'VALIDATION_ERROR' }
  }

  return null
}

export async function writeContentAudit(args: {
  actorId: string
  actorRole: string
  action: string
  targetKey?: string
  metadata?: Record<string, unknown>
}) {
  await prisma.siteContentAuditLog.create({
    data: {
      actorId: args.actorId,
      actorRole: args.actorRole,
      action: args.action,
      targetKey: args.targetKey ?? null,
      metadata: args.metadata ? JSON.stringify(args.metadata) : null,
    },
  })
}

export function diffSummary(before: string, after: string): string {
  const delta = after.length - before.length
  const sign = delta >= 0 ? '+' : ''
  return `${sign}${delta} 字符`
}

export function placeholderArray(block: { allowedPlaceholders: string; requiredPlaceholders: string }) {
  return {
    allowed: toPlaceholderArray(block.allowedPlaceholders),
    required: toPlaceholderArray(block.requiredPlaceholders),
  }
}
