import { z } from 'zod'
import { withRouteHandler } from '@/lib/api-handler'
import prisma from '@/lib/prisma'
import { AppError } from '@/lib/errors'
import {
  validateContentValue,
  writeContentAudit,
  diffSummary,
} from '@/lib/content/admin'

const DraftBodySchema = z
  .object({
    draftValue: z.string().max(50000),
    expectedVersion: z.number().int().min(1),
    note: z.string().trim().max(500).optional(),
  })
  .strict()

export const PUT = withRouteHandler({
  auth: { mode: 'admin', roles: ['SUPER_ADMIN', 'ADMIN', 'CONTENT_EDITOR'] },
  bodySchema: DraftBodySchema,
  handler: async ({ params, auth, body }) => {
    const key = params.key
    const block = await prisma.siteContentBlock.findUnique({ where: { key } })
    if (!block) throw new AppError('NOT_FOUND', '未找到该文案 Key', 404)

    // RBAC：锁控/高危 key 仅 SUPER_ADMIN 可编辑
    if ((block.isLocked || block.requiresSuperAdmin) && auth.role !== 'SUPER_ADMIN') {
      await writeContentAudit({
        actorId: auth.actorId,
        actorRole: auth.role,
        action: 'CONTENT_FORBIDDEN',
        targetKey: key,
        metadata: { reason: 'isLocked_or_requiresSuperAdmin' },
      })
      throw new AppError('FORBIDDEN', '该 Key 已锁定或属高危文案，仅超级管理员可编辑', 403)
    }

    // XSS + 占位符校验
    const invalid = validateContentValue(key, body.draftValue)
    if (invalid) {
      await writeContentAudit({
        actorId: auth.actorId,
        actorRole: auth.role,
        action: 'CONTENT_XSS_REJECTED',
        targetKey: key,
        metadata: { rejectionReason: invalid.code },
      })
      throw new AppError(invalid.code, invalid.error, 400)
    }

    // 乐观锁：version 不匹配 → 409 CONFLICT
    if (body.expectedVersion !== block.version) {
      await writeContentAudit({
        actorId: auth.actorId,
        actorRole: auth.role,
        action: 'CONTENT_DRAFT_SAVE',
        targetKey: key,
        metadata: { expectedVersion: body.expectedVersion, actualVersion: block.version },
      })
      throw new AppError('CONFLICT', '该文案已被他人修改，请刷新后对比再保存', 409)
    }

    const updated = await prisma.siteContentBlock.update({
      where: { key },
      data: {
        draftValue: body.draftValue,
        version: block.version + 1,
        status: block.publishedValue === null ? 'DRAFT' : 'MODIFIED',
        updatedBy: auth.email ?? auth.actorId,
      },
    })

    await writeContentAudit({
      actorId: auth.actorId,
      actorRole: auth.role,
      action: 'CONTENT_DRAFT_SAVE',
      targetKey: key,
      metadata: { note: body.note, diff: diffSummary(block.draftValue, body.draftValue) },
    })

    return { version: updated.version, status: updated.status }
  },
})
