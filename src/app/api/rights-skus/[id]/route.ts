import { NextRequest, NextResponse } from 'next/server'
import prisma from '@/lib/prisma'
import { syncSkuKnowledgeChunks, validateSkuBundle } from '@/lib/rag/sync'
import { withRouteHandler } from '@/lib/api-handler'

export const PUT = withRouteHandler({
  auth: { mode: 'admin' },
  handler: async ({ req, params }) => {
  try {
    const { id } = params
    const b = await req.json()
    // 保存前 DDI 冲突校验（命中 block_bundle 且无 overrideReason → 409 拦截）
    const bundle = await validateSkuBundle(Number(b.drugFamilyId), b.supplement, b.otc, b.bundledItemsJson)
    if (bundle.requireOverride && !b.overrideReason) {
      return NextResponse.json({ error: '检测到高危临床冲突，禁止上架', conflictRules: bundle.conflictRules.map((r) => ({ ruleCode: r.ruleCode, riskLevel: r.riskLevel, mechanism: r.mechanism, suggestedAction: r.suggestedAction })), requireOverride: true }, { status: 409 })
    }

    const row = await prisma.rightsSku.update({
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
    await syncSkuKnowledgeChunks(row.id) // 热同步权益包切片（isActive=false 即下架隐身）
    return NextResponse.json(row)
  } catch (err) {
    console.error('[PUT /api/rights-skus]', err)
    return NextResponse.json({ error: '服务器内部错误，请稍后重试' }, { status: 500 })
  }
  },
})

export const DELETE = withRouteHandler({
  auth: { mode: 'admin' },
  handler: async ({ params }) => {
  try {
    const { id } = params
    await prisma.rightsSku.delete({ where: { id: Number(id) } })
    await syncSkuKnowledgeChunks(Number(id)) // 下架切片（findUnique 返回 null → isActive=false）
    return NextResponse.json({ ok: true })
  } catch (err) {
    console.error('[DELETE /api/rights-skus]', err)
    return NextResponse.json({ error: '服务器内部错误，请稍后重试' }, { status: 500 })
  }
  },
})
