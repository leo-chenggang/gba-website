import { NextRequest, NextResponse } from 'next/server'
import prisma from '@/lib/prisma'
import { syncDrugFamilyKnowledgeChunks } from '@/lib/rag/sync'
import { withRouteHandler } from '@/lib/api-handler'

export async function GET(_req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const row = await prisma.drugFamily.findUnique({ where: { id: Number(id) }, include: { skus: true } })
  if (!row) return NextResponse.json({ error: '未找到' }, { status: 404 })
  return NextResponse.json(row)
}

export const PUT = withRouteHandler({
  auth: { mode: 'admin' },
  handler: async ({ req, params }) => {
  try {
    const { id } = params
    const b = await req.json()
    const row = await prisma.drugFamily.update({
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
    await syncDrugFamilyKnowledgeChunks(Number(id)) // 热同步知识切片
    return NextResponse.json(row)
  } catch (err) {
    console.error('[PUT /api/drug-families]', err)
    return NextResponse.json({ error: '服务器内部错误，请稍后重试' }, { status: 500 })
  }
  },
})

export const DELETE = withRouteHandler({
  auth: { mode: 'admin' },
  handler: async ({ params }) => {
  try {
    const { id } = params
    await prisma.drugFamily.delete({ where: { id: Number(id) } })
    await syncDrugFamilyKnowledgeChunks(Number(id)) // 下架切片（findUnique 返回 null → isActive=false）
    return NextResponse.json({ ok: true })
  } catch (err) {
    console.error('[DELETE /api/drug-families]', err)
    return NextResponse.json({ error: '服务器内部错误，请稍后重试' }, { status: 500 })
  }
  },
})
