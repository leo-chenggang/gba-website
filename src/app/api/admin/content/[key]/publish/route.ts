import { z } from 'zod'
import { withRouteHandler } from '@/lib/api-handler'
import prisma from '@/lib/prisma'
import { AppError } from '@/lib/errors'
import { validateContentValue, writeContentAudit } from '@/lib/content/admin'
import { revalidateTag } from '@/lib/content/server'

const PublishBodySchema = z
  .object({
    expectedVersion: z.number().int().min(1).optional(),
    note: z.string().trim().max(500).optional(),
  })
  .strict()

export const POST = withRouteHandler({
  auth: { mode: 'admin', roles: ['SUPER_ADMIN', 'ADMIN'] },
  bodySchema: PublishBodySchema,
  handler: async ({ params, auth, body }) => {
    const key = params.key
    const block = await prisma.siteContentBlock.findUnique({ where: { key } })
    if (!block) throw new AppError('NOT_FOUND', '未找到该文案 Key', 404)

    // 高危 key 仅 SUPER_ADMIN 可发布
    if (block.requiresSuperAdmin && auth.role !== 'SUPER_ADMIN') {
      throw new AppError('FORBIDDEN', '该 Key 属高危文案，仅超级管理员可发布', 403)
    }

    const invalid = validateContentValue(key, block.draftValue)
    if (invalid) {
      throw new AppError(invalid.code, invalid.error, 400)
    }

    if (body.expectedVersion && body.expectedVersion !== block.version) {
      throw new AppError('CONFLICT', '该文案已被他人修改，请刷新后重试', 409)
    }

    const newVersion = block.version + 1
    await prisma.$transaction(async (tx) => {
      await tx.siteContentBlock.update({
        where: { key },
        data: {
          publishedValue: block.draftValue,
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
          value: block.draftValue,
          contentType: block.contentType,
          changeType: 'PUBLISH',
          note: body.note ?? null,
          createdBy: auth.email ?? auth.actorId,
        },
      })
      await tx.siteContentAuditLog.create({
        data: {
          actorId: auth.actorId,
          actorRole: auth.role,
          action: 'CONTENT_PUBLISH',
          targetKey: key,
          metadata: body.note ? JSON.stringify({ note: body.note }) : null,
        },
      })
    })

    // 失效缓存（按模块 + 全站 tag）
    revalidateTag('site-content', 'default')
    revalidateTag(`site-content:${block.module}`, 'default')

    return { version: newVersion, status: 'PUBLISHED' }
  },
})
