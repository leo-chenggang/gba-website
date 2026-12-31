import { z } from 'zod'
import { withRouteHandler } from '@/lib/api-handler'
import prisma from '@/lib/prisma'

const AuditQuerySchema = z
  .object({
    targetKey: z.string().trim().max(160).optional(),
    actorId: z.string().trim().max(100).optional(),
    action: z.string().trim().max(64).optional(),
    page: z.coerce.number().int().min(1).default(1),
    pageSize: z.coerce.number().int().min(1).max(100).default(20),
  })
  .strict()

export const GET = withRouteHandler({
  auth: { mode: 'admin', roles: ['SUPER_ADMIN', 'AUDITOR'] },
  querySchema: AuditQuerySchema,
  handler: async ({ query, auth }) => {
    const where: Record<string, unknown> = {}
    if (query.targetKey) where.targetKey = query.targetKey
    if (query.actorId) where.actorId = query.actorId
    if (query.action) where.action = query.action

    const [total, rows] = await Promise.all([
      prisma.siteContentAuditLog.count({ where: where as never }),
      prisma.siteContentAuditLog.findMany({
        where: where as never,
        orderBy: { createdAt: 'desc' },
        skip: (query.page - 1) * query.pageSize,
        take: query.pageSize,
      }),
    ])

    return { total, page: query.page, pageSize: query.pageSize, rows, viewerRole: auth.role }
  },
})
