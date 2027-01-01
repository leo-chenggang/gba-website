import { z } from 'zod'
import { withRouteHandler } from '@/lib/api-handler'
import prisma from '@/lib/prisma'

const ListQuerySchema = z
  .object({
    module: z.string().trim().max(64).optional(),
    q: z.string().trim().max(80).optional(),
    status: z.string().trim().max(20).optional(),
    page: z.coerce.number().int().min(1).default(1),
    pageSize: z.coerce.number().int().min(1).max(100).default(20),
  })
  .strict()

export const GET = withRouteHandler({
  auth: { mode: 'admin', roles: ['SUPER_ADMIN', 'ADMIN', 'CONTENT_EDITOR', 'AUDITOR'] },
  querySchema: ListQuerySchema,
  handler: async ({ query }) => {
    const where: Record<string, unknown> = {}
    if (query.module) where.module = query.module
    if (query.status) where.status = query.status
    if (query.q) {
      where.OR = [
        { key: { contains: query.q } },
        { label: { contains: query.q } },
        { draftValue: { contains: query.q } },
      ]
    }

    const [total, rows] = await Promise.all([
      prisma.siteContentBlock.count({ where: where as never }),
      prisma.siteContentBlock.findMany({
        where: where as never,
        orderBy: { updatedAt: 'desc' },
        skip: (query.page - 1) * query.pageSize,
        take: query.pageSize,
        select: {
          id: true,
          key: true,
          module: true,
          label: true,
          contentType: true,
          status: true,
          isLocked: true,
          requiresSuperAdmin: true,
          version: true,
          publishedBy: true,
          publishedAt: true,
          updatedAt: true,
        },
      }),
    ])

    const statusCounts = await prisma.siteContentBlock.groupBy({
      by: ['status'],
      _count: { _all: true },
    })

    return {
      total,
      page: query.page,
      pageSize: query.pageSize,
      rows,
      statusCounts,
    }
  },
})
