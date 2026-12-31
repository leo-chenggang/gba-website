import { NextRequest, NextResponse } from 'next/server'
import prisma, { withTransaction } from '@/lib/prisma'
import { syncSkuKnowledgeChunks, validateSkuBundle } from '@/lib/rag/sync'
import { withRouteHandler } from '@/lib/api-handler'
import { writeAdminAuditLog } from '@/lib/audit-log'
import { revalidateFor } from '@/lib/cache'

export async function GET() {
  const list = await prisma.rightsSku.findMany({
    where: { deletedAt: null },
    orderBy: [{ drugFamilyId: 'asc' }, { price: 'asc' }],
    include: { drugFamily: { select: { id: true, hkBrandName: true, genericName: true, diseaseCategory: true } } },
  })
  return NextResponse.json(list)
}

export const POST = withRouteHandler({
  auth: { mode: 'admin' },
  handler: async ({ req, auth, requestId }) => {
    const b = await req.json()
    if (!b.code) return NextResponse.json({ error: 'SKU 编码为必填项' }, { status: 400 })
    if (!b.drugFamilyId) return NextResponse.json({ error: '药品家族为必填项' }, { status: 400 })
    if (!b.period) return NextResponse.json({ error: '周期为必填项' }, { status: 400 })
    if (!b.tier) return NextResponse.json({ error: '层级为必填项' }, { status: 400 })
    // 保存前 DDI 冲突校验（仅警示：命中高危冲突仍允许上架，自动标记 ddiWarningLevel，对齐 P2_06「绝不 409 阻断」红线）
    const bundle = await validateSkuBundle(Number(b.drugFamilyId), b.supplement, b.otc, b.bundledItemsJson)
    const conflictRules = bundle.conflictRules.map((r) => ({ ruleCode: r.ruleCode, riskLevel: r.riskLevel, mechanism: r.mechanism, suggestedAction: r.suggestedAction }))
    const ddiLevel = bundle.requireOverride
      ? 'HIGH'
      : bundle.conflictRules.length > 0
        ? 'MOD_HIGH'
        : (b.ddiWarningLevel || null)

    const row = await withTransaction(async (tx) => {
      const created = await tx.rightsSku.create({
        data: {
          code: b.code, drugFamilyId: Number(b.drugFamilyId), dosage: b.dosage,
          period: b.period, tier: b.tier, drugCount: b.drugCount, supplement: b.supplement,
          otc: b.otc, hasEr1: b.hasEr1 ?? false, price: Number(b.price) || 0,
          b2bTag: b.b2bTag, sortOrder: b.sortOrder ?? 0,
          imageDisplayMode: b.imageDisplayMode || 'AUTO_COLLAGE', customCoverUrl: b.customCoverUrl,
          customBannerUrl: b.customBannerUrl, appendItemGallery: b.appendItemGallery ?? true,
          collageItemOrder: b.collageItemOrder,
          bundledItemsJson: b.bundledItemsJson, altReplaceSkuId: b.altReplaceSkuId, ddiWarningLevel: ddiLevel,
        },
      })
      await syncSkuKnowledgeChunks(created.id, tx) // 热同步权益包切片（同一事务）
      return created
    })
    await writeAdminAuditLog({
      requestId,
      auth,
      action: 'CREATE',
      resourceType: 'RightsSku',
      resourceId: row.id,
      afterJson: JSON.stringify({ id: row.id, code: row.code, drugFamilyId: row.drugFamilyId, tier: row.tier, price: row.price }),
    })
    revalidateFor('RightsSku')
    return NextResponse.json({ ...row, conflictRules, ddiWarningLevel: ddiLevel }, { status: 201 })
  },
})
