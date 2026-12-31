import type { Prisma } from '@prisma/client'
import { withTransaction } from '@/lib/prisma'
import { drugFamilyRepo } from '@/lib/repositories/drug-family.repo'
import { syncDrugFamilyKnowledgeChunks } from '@/lib/rag/sync'
import { writeAdminAuditLog } from '@/lib/audit-log'
import { revalidateFor } from '@/lib/cache'
import type { AuthContext } from '@/lib/auth/guards'

// services/ 业务编排层（02 §一）：事务 + RAG 同步 + 审计 + 缓存失效
// 铁律：route 只调 service，不直接 import prisma；revalidate 在事务提交后（勿在 tx 内）

type AuditCtx = { requestId: string; auth: AuthContext }

export const drugFamilyService = {
  async create(data: Prisma.DrugFamilyUncheckedCreateInput, ctx: AuditCtx) {
    const row = await withTransaction(async (tx) => {
      const created = await drugFamilyRepo.create(data, tx)
      await syncDrugFamilyKnowledgeChunks(created.id, tx)
      return created
    })
    await writeAdminAuditLog({
      requestId: ctx.requestId,
      auth: ctx.auth,
      action: 'CREATE',
      resourceType: 'DrugFamily',
      resourceId: row.id,
      afterJson: JSON.stringify({ id: row.id, slug: row.slug, genericName: row.genericName, hkBrandName: row.hkBrandName }),
    })
    revalidateFor('DrugFamily')
    return row
  },

  async update(id: number, data: Prisma.DrugFamilyUncheckedUpdateInput, ctx: AuditCtx) {
    const row = await withTransaction(async (tx) => {
      const updated = await drugFamilyRepo.update(id, data, tx)
      await syncDrugFamilyKnowledgeChunks(id, tx)
      return updated
    })
    await writeAdminAuditLog({
      requestId: ctx.requestId,
      auth: ctx.auth,
      action: 'UPDATE',
      resourceType: 'DrugFamily',
      resourceId: id,
      afterJson: JSON.stringify({ id: row.id, slug: row.slug, genericName: row.genericName, hkBrandName: row.hkBrandName, isActive: row.isActive }),
    })
    revalidateFor('DrugFamily')
    return row
  },

  async softDelete(id: number, ctx: AuditCtx) {
    await withTransaction(async (tx) => {
      await drugFamilyRepo.softDelete(id, tx)
      await syncDrugFamilyKnowledgeChunks(id, tx)
    })
    await writeAdminAuditLog({
      requestId: ctx.requestId,
      auth: ctx.auth,
      action: 'SOFT_DELETE',
      resourceType: 'DrugFamily',
      resourceId: id,
    })
    revalidateFor('DrugFamily')
  },

  async restore(id: number, ctx: AuditCtx) {
    await withTransaction(async (tx) => {
      await drugFamilyRepo.restore(id, tx)
      await syncDrugFamilyKnowledgeChunks(id, tx)
    })
    await writeAdminAuditLog({
      requestId: ctx.requestId,
      auth: ctx.auth,
      action: 'RESTORE',
      resourceType: 'DrugFamily',
      resourceId: id,
    })
    revalidateFor('DrugFamily')
  },
}
