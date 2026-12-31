import prisma from '@/lib/prisma'
import type { AuthContext } from '@/lib/auth/guards'

// 不可变后台操作审计（03 §1.3 AdminAuditLog）
// 失败不阻断业务（审计是旁路，非主链路）；beforeJson/afterJson 严禁写入密码/密钥/明文手机号

export type AuditAction =
  | 'CREATE'
  | 'UPDATE'
  | 'DELETE'
  | 'SOFT_DELETE'
  | 'RESTORE'
  | 'PUBLISH'
  | 'UNPUBLISH'
  | 'EXPORT'
  | 'LOGIN'
  | 'LOGIN_FAIL'
  | 'PASSWORD_CHANGE'
  | 'VIEW_PII'
  | 'KNOWLEDGE_REBUILD'
  | 'EVAL_RUN'
  | 'BATCH_ACTIVATE'
  | 'BATCH_DEACTIVATE'
  | 'BATCH_SOFT_DELETE'
  | 'BATCH_RESTORE'
  | '2FA_ENABLE'
  | '2FA_DISABLE'

export async function writeAdminAuditLog(p: {
  requestId: string
  auth: AuthContext
  action: AuditAction
  resourceType: string
  resourceId?: string | number | null
  beforeJson?: string | null
  afterJson?: string | null
  ipHash?: string | null
  userAgent?: string | null
  status?: 'SUCCESS' | 'DENIED' | 'FAILED'
}): Promise<void> {
  try {
    await prisma.adminAuditLog.create({
      data: {
        requestId: p.requestId,
        actorType: p.auth.actorType,
        actorId: p.auth.actorId,
        actorEmail: p.auth.email ?? null,
        actorRole: p.auth.role,
        action: p.action,
        resourceType: p.resourceType,
        resourceId: p.resourceId != null ? String(p.resourceId) : null,
        beforeJson: p.beforeJson ?? null,
        afterJson: p.afterJson ?? null,
        ipHash: p.ipHash ?? null,
        userAgent: p.userAgent ?? null,
        status: p.status ?? 'SUCCESS',
      },
    })
  } catch (e) {
    console.warn('[audit-log] 写入失败（非致命，不阻断业务）:', e)
  }
}
