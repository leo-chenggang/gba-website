import { NextRequest, NextResponse } from 'next/server'
import prisma, { withTransaction } from '@/lib/prisma'
import { syncDrugFamilyKnowledgeChunks } from '@/lib/rag/sync'
import { withRouteHandler } from '@/lib/api-handler'
import { writeAdminAuditLog } from '@/lib/audit-log'
import { revalidateFor } from '@/lib/cache'

export async function GET() {
  const list = await prisma.drugFamily.findMany({
    where: { deletedAt: null },
    orderBy: { sortOrder: 'asc' },
    include: { _count: { select: { skus: true } } },
  })
  return NextResponse.json(list)
}

export const POST = withRouteHandler({
  auth: { mode: 'admin' },
  handler: async ({ req, auth, requestId }) => {
    const b = await req.json()
    if (!b.slug) return NextResponse.json({ error: 'slug 为必填项' }, { status: 400 })
    if (!b.genericName) return NextResponse.json({ error: '内地通用名为必填项' }, { status: 400 })
    if (!b.hkBrandName) return NextResponse.json({ error: '港版药名为必填项' }, { status: 400 })
    const row = await withTransaction(async (tx) => {
      const created = await tx.drugFamily.create({
        data: {
          slug: b.slug, diseaseCategory: b.diseaseCategory || '', genericName: b.genericName,
          genericNameEn: b.genericNameEn, hkBrandName: b.hkBrandName, hkProductName: b.hkProductName,
          mainlandBrand: b.mainlandBrand, isOriginator: b.isOriginator ?? true,
          manufacturer: b.manufacturer, certHolder: b.certHolder, regNos: b.regNos,
          legalClass: b.legalClass || 'POM', dosageForm: b.dosageForm, techIcon: b.techIcon,
          dosageOptions: b.dosageOptions, techSelling: b.techSelling,
          identity: b.identity, formulation: b.formulation, indication: b.indication,
          usage: b.usage, adverse: b.adverse, interaction: b.interaction,
          blackBox: b.blackBox, specWarning: b.specWarning, storageTemp: b.storageTemp,
          imageUrl: b.imageUrl, hkRegZoomUrl: b.hkRegZoomUrl, labelBackUrl: b.labelBackUrl,
          variantImages: b.variantImages, processImageUrl: b.processImageUrl,
          specDetail: b.specDetail, coaNote: b.coaNote, slaNote: b.slaNote,
          sortOrder: b.sortOrder ?? 0,
        },
      })
      await syncDrugFamilyKnowledgeChunks(created.id, tx) // 热同步知识切片（同一事务，失败回滚）
      return created
    })
    await writeAdminAuditLog({
      requestId,
      auth,
      action: 'CREATE',
      resourceType: 'DrugFamily',
      resourceId: row.id,
      afterJson: JSON.stringify({ id: row.id, slug: row.slug, genericName: row.genericName, hkBrandName: row.hkBrandName }),
    })
    revalidateFor('DrugFamily')
    return NextResponse.json(row, { status: 201 })
  },
})
