import { z } from 'zod'
import { withRouteHandler } from '@/lib/api-handler'
import prisma from '@/lib/prisma'
import { AppError } from '@/lib/errors'
import { validateContentValue } from '@/lib/content/admin'
import { revalidateTag } from '@/lib/content/server'

const RollbackBodySchema = z
  .object({
    revisionId: z.string().min(1).max(64),
    expectedVersion: z.number().int().min(1),
    note: z.string().trim().min(1).max(500), // 强制填写回滚原因
  })
  .strict()

export const POST = withRouteHandler({
  auth: { mode: 'admin', roles: ['SUPER_ADMIN'] },
  bodySchema: RollbackBodySchema,
  handler: async ({ params, auth, body }) => {
    const key = params.key
    const block = await prisma.siteContentBlock.findUnique({ where: { key } })
    if (!block) throw new AppError('NOT_FOUND', '未找到该文案 Key', 404)

    if (body.expectedVersion !== block.version) {
      throw new AppError('CONFLICT', '该文案已被他人修改，请刷新后重试', 409)
    }

    const rev = await prisma.siteContentRevision.findUnique({
      where: { id: body.revisionId },
    })
    if (!rev || rev.key !== key) {
      throw new AppError('NOT_FOUND', '未找到该历史版本', 404)
    }

    // 回滚值同样须过 XSS + 占位符校验
    const invalid = validateContentValue(key, rev.value)
    if (invalid) throw new AppError(invalid.code, invalid.error, 400)

    const newVersion = block.version + 1
    await prisma.$transaction(async (tx) => {
      await tx.siteContentBlock.update({
        where: { key },
        data: {
          draftValue: rev.value,
          publishedValue: rev.value,
          status: 'PUBLISHED',
          version: newVersion,
          publishedBy: auth.email ?? auth.actorId,
          publishedAt: new Date(),
        },
      })
      await tx.siteContentRevision.create({
        data: {
          blockId: block.id,
          key,
          version: newVersion,
          value: rev.value,
          contentType: block.contentType,
          changeType: 'ROLLBACK',
          note: `回滚至 v${rev.version}：${body.note}`,
          createdBy: auth.email ?? auth.actorId,
        },
      })
      await tx.siteContentAuditLog.create({
        data: {
          actorId: auth.actorId,
          actorRole: auth.role,
          action: 'CONTENT_ROLLBACK',
          targetKey: key,
          metadata: JSON.stringify({ fromRevision: rev.version, note: body.note }),
        },
      })
    })

    revalidateTag('site-content', 'default')
    revalidateTag(`site-content:${block.module}`, 'default')

    return { version: newVersion, status: 'PUBLISHED' }
  },
})
