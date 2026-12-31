import { NextRequest, NextResponse } from 'next/server'
import prisma, { withTransaction } from '@/lib/prisma'
import { syncSkuKnowledgeChunks, validateSkuBundle } from '@/lib/rag/sync'
import { withRouteHandler } from '@/lib/api-handler'
import { writeAdminAuditLog } from '@/lib/audit-log'
import { revalidateFor } from '@/lib/cache'

export const PUT = withRouteHandler({
  auth: { mode: 'admin' },
  handler: async ({ req, params, auth, requestId }) => {
    const { id } = params
    const b = await req.json()
    // 保存前 DDI 冲突校验（命中 block_bundle 且无 overrideReason → 409 拦截）
    const bundle = await validateSkuBundle(Number(b.drugFamilyId), b.supplement, b.otc, b.bundledItemsJson)
    if (bundle.requireOverride && !b.overrideReason) {
      return NextResponse.json({ error: '检测到高危临床冲突，禁止上架', conflictRules: bundle.conflictRules.map((r) => ({ ruleCode: r.ruleCode, riskLevel: r.riskLevel, mechanism: r.mechanism, suggestedAction: r.suggestedAction })), requireOverride: true }, { status: 409 })
    }

    const row = await withTransaction(async (tx) => {
      const updated = await tx.rightsSku.update({
        where: { id: Number(id) },
        data: {
          code: b.code, drugFamilyId: Number(b.drugFamilyId), dosage: b.dosage,
          period: b.period, tier: b.tier, drugCount: b.drugCount, supplement: b.supplement,
          otc: b.otc, hasEr1: b.hasEr1, price: Number(b.price) || 0,
          b2bTag: b.b2bTag, sortOrder: b.sortOrder, isActive: b.isActive,
          imageDisplayMode: b.imageDisplayMode || 'AUTO_COLLAGE', customCoverUrl: b.customCoverUrl,
          customBannerUrl: b.customBannerUrl, appendItemGallery: b.appendItemGallery ?? true,
          collageItemOrder: b.collageItemOrder,
          bundledItemsJson: b.bundledItemsJson, altReplaceSkuId: b.altReplaceSkuId, ddiWarningLevel: b.ddiWarningLevel,
        },
      })
      await syncSkuKnowledgeChunks(updated.id, tx) // 热同步权益包切片（同一事务，isActive=false 即下架隐身）
      return updated
    })
    await writeAdminAuditLog({
      requestId,
      auth,
      action: 'UPDATE',
      resourceType: 'RightsSku',
      resourceId: row.id,
      afterJson: JSON.stringify({ id: row.id, code: row.code, drugFamilyId: row.drugFamilyId, tier: row.tier, price: row.price, isActive: row.isActive }),
    })
    revalidateFor('RightsSku')
    return NextResponse.json(row)
  },
})

export const DELETE = withRouteHandler({
  auth: { mode: 'admin' },
  handler: async ({ params, auth, requestId }) => {
    const { id } = params
    await withTransaction(async (tx) => {
      await tx.rightsSku.update({
        where: { id: Number(id) },
        data: { deletedAt: new Date(), isActive: false, workflowStatus: 'ARCHIVED' },
      })
      await syncSkuKnowledgeChunks(Number(id), tx) // isActive=false → 下架切片
    })
    await writeAdminAuditLog({
      requestId,
      auth,
      action: 'SOFT_DELETE',
      resourceType: 'RightsSku',
      resourceId: id,
    })
    revalidateFor('RightsSku')
    return NextResponse.json({ ok: true })
  },
})
