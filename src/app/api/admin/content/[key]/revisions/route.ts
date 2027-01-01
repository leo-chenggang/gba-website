import { withRouteHandler } from '@/lib/api-handler'
import prisma from '@/lib/prisma'
import { AppError } from '@/lib/errors'

export const GET = withRouteHandler({
  auth: { mode: 'admin', roles: ['SUPER_ADMIN', 'ADMIN', 'CONTENT_EDITOR', 'AUDITOR'] },
  handler: async ({ params }) => {
    const key = params.key
    const block = await prisma.siteContentBlock.findUnique({ where: { key } })
    if (!block) throw new AppError('NOT_FOUND', '未找到该文案 Key', 404)

    const revisions = await prisma.siteContentRevision.findMany({
      where: { key },
      orderBy: { version: 'desc' },
      take: 100,
    })
    return { currentVersion: block.version, revisions }
  },
})
