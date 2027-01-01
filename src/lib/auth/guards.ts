import { NextRequest } from 'next/server'
import { AppError } from '@/lib/errors'
import { checkAuth, getAdminSession } from '@/lib/auth'
import prisma from '@/lib/prisma'
import { getPharmacistSession } from '@/lib/pharmacist-auth'
import { getPartnerSession } from '@/lib/partner-auth'
import {
  ADMIN_ROLES,
  hasPermission,
  hasAllPermissions,
} from '@/lib/auth/permissions'
import type { AdminRole, Permission } from '@/lib/auth/permissions'

export type { AdminRole, Permission }
export { ADMIN_ROLES }

export interface AuthContext {
  actorType: 'admin' | 'pharmacist' | 'partner' | 'cron' | 'anonymous'
  actorId: string
  role: string
  email?: string
  partnerId?: string
  orgCode?: string
}

export interface AdminAuthOptions {
  /** 旧角色白名单（迁移期兼容，Phase 2 移除） */
  roles?: readonly AdminRole[]
  /** 推荐：单权限或全满足权限组 */
  permission?: Permission | readonly Permission[]
}

// 服务端权威权限判断（Capability-Based，Deny-by-default）
export function can(role: string, perm: string): boolean {
  if (role === 'SUPER_ADMIN') return true
  return hasPermission(role as AdminRole, perm as Permission)
}

export async function requireAdmin(
  _req: NextRequest,
  opts?: AdminAuthOptions
): Promise<AuthContext> {
  const session = await getAdminSession()
  if (!session) throw new AppError('UNAUTHORIZED', '请先登录管理后台', 401)

  const role = session.role as AdminRole

  // permission 优先于 roles（方案 FIX_01 §2.3）
  if (opts?.permission) {
    const required = Array.isArray(opts.permission)
      ? (opts.permission as readonly Permission[])
      : ([opts.permission] as readonly Permission[])
    if (!hasAllPermissions(role, required)) {
      // 异步写不可篡改审计（FIX_01 §2.3，fire-and-forget 不阻塞 403 响应）
      prisma.adminAuditLog
        .create({
          data: {
            requestId: _req.headers.get('x-request-id') || '',
            actorType: 'admin',
            actorId: session.id,
            actorEmail: session.email,
            actorRole: session.role,
            action: 'authz.denied',
            resourceType: 'PartnerOrg',
            ipHash: '',
          },
        })
        .catch(() => {})
      throw new AppError(
        'FORBIDDEN',
        `当前账号无权限执行此操作（需要 ${required.join(' / ')} 权限）。如需开通，请联系超级管理员。`,
        403
      )
    }
  } else if (opts?.roles && opts.roles.length > 0 && !(opts.roles as readonly string[]).includes(role)) {
    throw new AppError('FORBIDDEN', '当前账号无权限执行此操作', 403)
  }

  return { actorType: 'admin', actorId: session.id, role: session.role, email: session.email }
}

// 细粒度权限校验（按权限点而非角色）
export async function requirePermission(perm: Permission): Promise<AuthContext> {
  return requireAdmin({} as NextRequest, { permission: perm })
}

export async function requirePharmacist(
  _req: NextRequest,
  _allowedRoles: Array<'PHARMACIST' | 'LEAD_PHARMACIST'> = ['PHARMACIST', 'LEAD_PHARMACIST']
): Promise<AuthContext> {
  const session = await getPharmacistSession()
  if (session) {
    return { actorType: 'pharmacist', actorId: session.id, role: session.role, email: session.email }
  }
  // 允许管理员兜底排障
  const admin = await checkAuth()
  if (admin) {
    return { actorType: 'admin', actorId: 'admin', role: 'ADMIN' }
  }
  throw new AppError('UNAUTHORIZED', '请先登录药剂师工作台', 401)
}

export async function requirePartner(_req: NextRequest): Promise<AuthContext> {
  const session = await getPartnerSession()
  if (!session) throw new AppError('UNAUTHORIZED', '请先登录合作方门户', 401)
  return {
    actorType: 'partner',
    actorId: String(session.accountId),
    role: 'PARTNER_ADMIN',
    email: session.email,
    partnerId: String(session.accountId),
  }
}
