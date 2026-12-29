import { NextRequest, NextResponse } from 'next/server'
import prisma from '@/lib/prisma'

export async function PUT(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params
    const b = await req.json()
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
      },
    })
    return NextResponse.json(row)
  } catch (err) {
    console.error('[PUT /api/rights-skus]', err)
    return NextResponse.json({ error: String(err) }, { status: 500 })
  }
}

export async function DELETE(_req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params
    await prisma.rightsSku.delete({ where: { id: Number(id) } })
    return NextResponse.json({ ok: true })
  } catch (err) {
    console.error('[DELETE /api/rights-skus]', err)
    return NextResponse.json({ error: String(err) }, { status: 500 })
  }
}
