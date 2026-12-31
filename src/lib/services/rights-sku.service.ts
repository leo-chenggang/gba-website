import { withTransaction } from '@/lib/prisma'
import { rightsSkuRepo } from '@/lib/repositories/rights-sku.repo'
import { syncSkuKnowledgeChunks } from '@/lib/rag/sync'
import { writeAdminAuditLog } from '@/lib/audit-log'
import { revalidateFor } from '@/lib/cache'
import type { AuthContext } from '@/lib/auth/guards'

// services/ 业务编排层：RightsSku 对称 drug-family.service（当前含 clone；完整 create/update 迁移见 README 路线图）
type AuditCtx = { requestId: string; auth: AuthContext }

export const rightsSkuService = {
  /** 一键克隆为 DRAFT 副本（04 §3.3）：code 追加 -copy-{ts}，状态 DRAFT */
  async clone(id: number, ctx: AuditCtx) {
    const src = await rightsSkuRepo.findById(id)
    if (!src) throw new Error('NOT_FOUND')
    const {
      id: _id, code, createdAt: _createdAt, updatedAt: _updatedAt, workflowStatus: _wfs,
      deletedAt: _delAt, deletedBy: _delBy, updatedBy: _updBy, isActive: _active,
      ...data
    } = src
    const clone = await withTransaction(async (tx) => {
      const created = await rightsSkuRepo.create({
        ...data,
        code: `${code}-copy-${Date.now()}`,
        workflowStatus: 'DRAFT',
        isActive: false,
      }, tx)
      await syncSkuKnowledgeChunks(created.id, tx)
      return created
    })
    await writeAdminAuditLog({
      requestId: ctx.requestId,
      auth: ctx.auth,
      action: 'CREATE',
      resourceType: 'RightsSku',
      resourceId: clone.id,
      afterJson: JSON.stringify({ id: clone.id, code: clone.code, drugFamilyId: clone.drugFamilyId, tier: clone.tier, price: clone.price }),
    })
    revalidateFor('RightsSku')
    return clone
  },
}
