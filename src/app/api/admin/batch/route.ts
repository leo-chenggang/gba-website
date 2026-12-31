import { NextResponse } from 'next/server'
import { withTransaction } from '@/lib/prisma'
import { withRouteHandler } from '@/lib/api-handler'
import { writeAdminAuditLog } from '@/lib/audit-log'
import { revalidateFor } from '@/lib/cache'
import { syncDrugFamilyKnowledgeChunks, syncSkuKnowledgeChunks } from '@/lib/rag/sync'

// 批量上下架/软删/恢复（04 §3.4）：单事务，上限 100 条/次
const MAX_BATCH = 100
type ResourceType = 'DrugFamily' | 'RightsSku'
type Action = 'activate' | 'deactivate' | 'softDelete' | 'restore'

export const POST = withRouteHandler({
  auth: { mode: 'admin' },
  handler: async ({ req, auth, requestId }) => {
    const b = await req.json()
    const { resourceType, action, ids } = b as { resourceType: ResourceType; action: Action; ids: number[] }
    if (!['DrugFamily', 'RightsSku'].includes(resourceType)) return NextResponse.json({ error: '无效资源类型' }, { status: 400 })
    if (!['activate', 'deactivate', 'softDelete', 'restore'].includes(action)) return NextResponse.json({ error: '无效操作' }, { status: 400 })
    if (!Array.isArray(ids) || ids.length < 1 || ids.length > MAX_BATCH) return NextResponse.json({ error: `ids 数量需 1-${MAX_BATCH}` }, { status: 400 })
    const numericIds = ids.map(Number)

    const dataMap: Record<Action, Record<string, unknown>> = {
      activate: { isActive: true, workflowStatus: 'PUBLISHED' },
      deactivate: { isActive: false, workflowStatus: 'ARCHIVED' },
      softDelete: { isActive: false, workflowStatus: 'ARCHIVED', deletedAt: new Date() },
      restore: { isActive: true, workflowStatus: 'PUBLISHED', deletedAt: null },
    }
    const data = dataMap[action]

    await withTransaction(async (tx) => {
      if (resourceType === 'DrugFamily') {
        await tx.drugFamily.updateMany({ where: { id: { in: numericIds } }, data })
        for (const id of numericIds) await syncDrugFamilyKnowledgeChunks(id, tx)
      } else {
        await tx.rightsSku.updateMany({ where: { id: { in: numericIds } }, data })
        for (const id of numericIds) await syncSkuKnowledgeChunks(id, tx)
      }
    })

    await writeAdminAuditLog({
      requestId,
      auth,
      action: action === 'activate' ? 'BATCH_ACTIVATE' : action === 'deactivate' ? 'BATCH_DEACTIVATE' : action === 'softDelete' ? 'BATCH_SOFT_DELETE' : 'BATCH_RESTORE',
      resourceType,
      resourceId: ids.join(','),
    })
    revalidateFor(resourceType)
    return NextResponse.json({ ok: true, count: ids.length })
  },
})
