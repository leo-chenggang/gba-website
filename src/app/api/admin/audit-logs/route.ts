import { NextResponse } from 'next/server'
import prisma from '@/lib/prisma'
import { withRouteHandler } from '@/lib/api-handler'

// 后台操作审计日志查询（04 §一 RBAC：SUPER_ADMIN/ADMIN/AUDITOR 只读）
// 鉴权走 getAdminSession（tokenVersion 比对）——管理员 tokenVersion +1 后旧 Cookie 立即 401
export const GET = withRouteHandler({
  auth: { mode: 'admin', roles: ['SUPER_ADMIN', 'ADMIN', 'AUDITOR'] },
  handler: async ({ req }) => {
    const sp = req.nextUrl.searchParams
    const page = Math.max(1, Number(sp.get('page') || 1))
    const pageSize = Math.min(100, Math.max(1, Number(sp.get('pageSize') || 20)))
    const [total, rows] = await Promise.all([
      prisma.adminAuditLog.count(),
      prisma.adminAuditLog.findMany({
        orderBy: { createdAt: 'desc' },
        skip: (page - 1) * pageSize,
        take: pageSize,
      }),
    ])
    return NextResponse.json({ total, page, pageSize, rows })
  },
})
