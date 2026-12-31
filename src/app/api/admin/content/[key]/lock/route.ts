import { z } from 'zod'
import { withRouteHandler } from '@/lib/api-handler'
import prisma from '@/lib/prisma'
import { AppError } from '@/lib/errors'
import { writeContentAudit } from '@/lib/content/admin'

const LockBodySchema = z
  .object({
    isLocked: z.boolean().optional(),
    requiresSuperAdmin: z.boolean().optional(),
  })
  .strict()

export const POST = withRouteHandler({
  auth: { mode: 'admin', roles: ['SUPER_ADMIN'] },
  bodySchema: LockBodySchema,
  handler: async ({ params, auth, body }) => {
    const key = params.key
    const block = await prisma.siteContentBlock.findUnique({ where: { key } })
    if (!block) throw new AppError('NOT_FOUND', '未找到该文案 Key', 404)

    const updated = await prisma.siteContentBlock.update({
      where: { key },
      data: {
        isLocked: body.isLocked ?? block.isLocked,
        requiresSuperAdmin: body.requiresSuperAdmin ?? block.requiresSuperAdmin,
      },
    })

    await writeContentAudit({
      actorId: auth.actorId,
      actorRole: auth.role,
      action: 'LOCK_TOGGLE',
      targetKey: key,
      metadata: { isLocked: updated.isLocked, requiresSuperAdmin: updated.requiresSuperAdmin },
    })

    return { isLocked: updated.isLocked, requiresSuperAdmin: updated.requiresSuperAdmin }
  },
})
