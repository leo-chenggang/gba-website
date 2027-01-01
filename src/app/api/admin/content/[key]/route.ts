import { withRouteHandler } from '@/lib/api-handler'
import prisma from '@/lib/prisma'
import { AppError } from '@/lib/errors'
import { SITE_CONTENT_DEFAULTS } from '@/lib/content/defaults'
import { toPlaceholderArray } from '@/lib/content/validators'

export const GET = withRouteHandler({
  auth: { mode: 'admin', roles: ['SUPER_ADMIN', 'ADMIN', 'CONTENT_EDITOR', 'AUDITOR'] },
  handler: async ({ params }) => {
    const key = params.key
    const block = await prisma.siteContentBlock.findUnique({ where: { key } })
    if (!block) {
      throw new AppError('NOT_FOUND', '未找到该文案 Key', 404)
    }
    const def = SITE_CONTENT_DEFAULTS[key]
    return {
      ...block,
      allowedPlaceholders: toPlaceholderArray(block.allowedPlaceholders),
      requiredPlaceholders: toPlaceholderArray(block.requiredPlaceholders),
      defaultMeta: def
        ? { contentType: def.contentType, module: def.module }
        : undefined,
    }
  },
})
