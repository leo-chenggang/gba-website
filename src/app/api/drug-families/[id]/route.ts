import { NextRequest, NextResponse } from 'next/server'
import prisma, { withTransaction } from '@/lib/prisma'
import { syncDrugFamilyKnowledgeChunks } from '@/lib/rag/sync'
import { withRouteHandler } from '@/lib/api-handler'
import { writeAdminAuditLog } from '@/lib/audit-log'
import { revalidateFor } from '@/lib/cache'

export async function GET(_req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const row = await prisma.drugFamily.findFirst({
    where: { id: Number(id), deletedAt: null },
    include: { skus: { where: { deletedAt: null } } },
  })
  if (!row) return NextResponse.json({ error: '未找到' }, { status: 404 })
  return NextResponse.json(row)
}

export const PUT = withRouteHandler({
  auth: { mode: 'admin' },
  handler: async ({ req, params, auth, requestId }) => {
    const { id } = params
    const b = await req.json()
    const row = await withTransaction(async (tx) => {
      const updated = await tx.drugFamily.update({
        where: { id: Number(id) },
        data: {
          slug: b.slug, diseaseCategory: b.diseaseCategory, genericName: b.genericName,
          genericNameEn: b.genericNameEn, hkBrandName: b.hkBrandName, hkProductName: b.hkProductName,
          mainlandBrand: b.mainlandBrand, isOriginator: b.isOriginator,
          manufacturer: b.manufacturer, certHolder: b.certHolder, regNos: b.regNos,
          legalClass: b.legalClass, dosageForm: b.dosageForm, techIcon: b.techIcon,
          dosageOptions: b.dosageOptions, techSelling: b.techSelling,
          identity: b.identity, formulation: b.formulation, indication: b.indication,
          usage: b.usage, adverse: b.adverse, interaction: b.interaction,
          blackBox: b.blackBox, specWarning: b.specWarning, storageTemp: b.storageTemp,
          imageUrl: b.imageUrl, hkRegZoomUrl: b.hkRegZoomUrl, labelBackUrl: b.labelBackUrl,
          variantImages: b.variantImages, processImageUrl: b.processImageUrl,
          specDetail: b.specDetail, coaNote: b.coaNote, slaNote: b.slaNote,
          sortOrder: b.sortOrder, isActive: b.isActive,
        },
      })
      await syncDrugFamilyKnowledgeChunks(Number(id), tx) // 热同步知识切片（同一事务）
      return updated
    })
    await writeAdminAuditLog({
      requestId,
      auth,
      action: 'UPDATE',
      resourceType: 'DrugFamily',
      resourceId: row.id,
      afterJson: JSON.stringify({ id: row.id, slug: row.slug, genericName: row.genericName, hkBrandName: row.hkBrandName, isActive: row.isActive }),
    })
    revalidateFor('DrugFamily')
    return NextResponse.json(row)
  },
})

export const DELETE = withRouteHandler({
  auth: { mode: 'admin' },
  handler: async ({ params, auth, requestId }) => {
    const { id } = params
    await withTransaction(async (tx) => {
      await tx.drugFamily.update({
        where: { id: Number(id) },
        data: { deletedAt: new Date(), isActive: false, workflowStatus: 'ARCHIVED' },
      })
      await syncDrugFamilyKnowledgeChunks(Number(id), tx) // isActive=false → 下架切片
    })
    await writeAdminAuditLog({
      requestId,
      auth,
      action: 'SOFT_DELETE',
      resourceType: 'DrugFamily',
      resourceId: id,
    })
    revalidateFor('DrugFamily')
    return NextResponse.json({ ok: true })
  },
})
