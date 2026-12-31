import { NextRequest } from 'next/server'
import { AppError } from '@/lib/errors'
import { checkAuth } from '@/lib/auth'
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

export async function requireAdmin(_req: NextRequest, _allowedRoles?: AdminRole[]): Promise<AuthContext> {
  const ok = await checkAuth()
  if (!ok) throw new AppError('UNAUTHORIZED', '请先登录管理后台', 401)
  // 现有 admin JWT 单一角色；多角色 RBAC（SUPER_ADMIN/ADMIN/EDITOR/AUDITOR）在 Sprint 2 升级
  return { actorType: 'admin', actorId: 'admin', role: 'ADMIN' }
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
