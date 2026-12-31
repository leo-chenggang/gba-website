import { NextResponse } from 'next/server'
import prisma, { withTransaction } from '@/lib/prisma'
import { withRouteHandler } from '@/lib/api-handler'
import { writeAdminAuditLog } from '@/lib/audit-log'
import { revalidateFor } from '@/lib/cache'
import { syncDrugFamilyKnowledgeChunks, syncSkuKnowledgeChunks } from '@/lib/rag/sync'

// 回收站恢复（04 §3.2）：清 deletedAt + isActive=true + workflowStatus=PUBLISHED，重新同步 RAG
export const POST = withRouteHandler({
  auth: { mode: 'admin' },
  handler: async ({ req, auth, requestId }) => {
    const b = await req.json()
    const resourceType = b?.resourceType
    const id = b?.id
    if (resourceType !== 'DrugFamily' && resourceType !== 'RightsSku') {
      return NextResponse.json({ error: '无效的资源类型' }, { status: 400 })
    }
    if (!id) return NextResponse.json({ error: '缺少资源 ID' }, { status: 400 })

    if (resourceType === 'DrugFamily') {
      await withTransaction(async (tx) => {
        await tx.drugFamily.update({
          where: { id: Number(id) },
          data: { deletedAt: null, isActive: true, workflowStatus: 'PUBLISHED' },
        })
        await syncDrugFamilyKnowledgeChunks(Number(id), tx)
      })
      await writeAdminAuditLog({ requestId, auth, action: 'RESTORE', resourceType: 'DrugFamily', resourceId: id })
      revalidateFor('DrugFamily')
    } else {
      await withTransaction(async (tx) => {
        await tx.rightsSku.update({
          where: { id: Number(id) },
          data: { deletedAt: null, isActive: true, workflowStatus: 'PUBLISHED' },
        })
        await syncSkuKnowledgeChunks(Number(id), tx)
      })
      await writeAdminAuditLog({ requestId, auth, action: 'RESTORE', resourceType: 'RightsSku', resourceId: id })
      revalidateFor('RightsSku')
    }
    return NextResponse.json({ ok: true })
  },
})
