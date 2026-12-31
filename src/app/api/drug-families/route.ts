import { NextRequest, NextResponse } from 'next/server'
import { drugFamilyRepo } from '@/lib/repositories/drug-family.repo'
import { drugFamilyService } from '@/lib/services/drug-family.service'
import { withRouteHandler } from '@/lib/api-handler'

export async function GET() {
  const list = await drugFamilyRepo.list()
  return NextResponse.json(list)
}

export const POST = withRouteHandler({
  auth: { mode: 'admin' },
  handler: async ({ req, auth, requestId }) => {
    const b = await req.json()
    if (!b.slug) return NextResponse.json({ error: 'slug 为必填项' }, { status: 400 })
    if (!b.genericName) return NextResponse.json({ error: '内地通用名为必填项' }, { status: 400 })
    if (!b.hkBrandName) return NextResponse.json({ error: '港版药名为必填项' }, { status: 400 })
    const row = await drugFamilyService.create({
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
    }, { requestId, auth })
    return NextResponse.json(row, { status: 201 })
  },
})
