import { NextRequest } from 'next/server'
import { AppError } from '@/lib/errors'
import { checkAuth, getAdminSession } from '@/lib/auth'
import { getPharmacistSession } from '@/lib/pharmacist-auth'
import { getPartnerSession } from '@/lib/partner-auth'

export type AdminRole = 'SUPER_ADMIN' | 'ADMIN' | 'EDITOR' | 'AUDITOR'

export interface AuthContext {
  actorType: 'admin' | 'pharmacist' | 'partner' | 'cron' | 'anonymous'
  actorId: string
  role: string
  email?: string
  partnerId?: string
  orgCode?: string
}

// ═══ V5.0 T2.2 RBAC 权限矩阵（04 §一，前后端双重校验的服务端权威）═══
export type Permission = string

const READ_PERMS: Permission[] = [
  'settings:read',
  'users:read',
  'drugs:read',
  'skus:read',
  'content:read',
  'clinical:read',
  'eval:read',
  'leads:read',
  'audit:read',
  'analytics:read',
]

const ROLE_PERMISSIONS: Record<AdminRole, Set<Permission>> = {
  SUPER_ADMIN: new Set(['*']),
  ADMIN: new Set([
    ...READ_PERMS,
    'settings:write',
    'users:write',
    'drugs:write',
    'drugs:review',
    'skus:write',
    'skus:review',
    'content:write',
    'content:publish',
    'clinical:write',
    'eval:run',
    'leads:export',
  ]),
  EDITOR: new Set([
    'drugs:read',
    'skus:read',
    'content:read',
    'content:write',
    'drugs:review',
    'skus:review',
  ]),
  AUDITOR: new Set([...READ_PERMS]),
}

// 服务端权威权限判断（前端 can() 仅优化体验，安全边界 100% 在此）
export function can(role: string, perm: Permission): boolean {
  if (role === 'SUPER_ADMIN') return true
  const perms = ROLE_PERMISSIONS[role as AdminRole]
  return perms?.has(perm) ?? false
}

export async function requireAdmin(_req: NextRequest, allowedRoles?: AdminRole[]): Promise<AuthContext> {
  const session = await getAdminSession()
  if (!session) throw new AppError('UNAUTHORIZED', '请先登录管理后台', 401)
  if (allowedRoles && allowedRoles.length > 0 && !allowedRoles.includes(session.role as AdminRole)) {
    throw new AppError('FORBIDDEN', '当前角色无权限执行此操作', 403)
  }
  return { actorType: 'admin', actorId: session.id, role: session.role, email: session.email }
}

// 细粒度权限校验（比 allowedRoles 更精确，按权限点而非角色）
export async function requirePermission(perm: Permission): Promise<AuthContext> {
  const session = await getAdminSession()
  if (!session) throw new AppError('UNAUTHORIZED', '请先登录管理后台', 401)
  if (!can(session.role, perm)) {
    throw new AppError('FORBIDDEN', '当前角色无权限执行此操作', 403)
  }
  return { actorType: 'admin', actorId: session.id, role: session.role, email: session.email }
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
