import { NextRequest, NextResponse } from 'next/server'
import { drugFamilyRepo } from '@/lib/repositories/drug-family.repo'
import { drugFamilyService } from '@/lib/services/drug-family.service'
import { withRouteHandler } from '@/lib/api-handler'

export async function GET(_req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const row = await drugFamilyRepo.findById(Number(id))
  if (!row) return NextResponse.json({ error: '未找到' }, { status: 404 })
  return NextResponse.json(row)
}

export const PUT = withRouteHandler({
  auth: { mode: 'admin' },
  handler: async ({ req, params, auth, requestId }) => {
    const { id } = params
    const b = await req.json()
    const row = await drugFamilyService.update(Number(id), {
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
    }, { requestId, auth })
    return NextResponse.json(row)
  },
})

export const DELETE = withRouteHandler({
  auth: { mode: 'admin' },
  handler: async ({ params, auth, requestId }) => {
    const { id } = params
    await drugFamilyService.softDelete(Number(id), { requestId, auth })
    return NextResponse.json({ ok: true })
  },
})
