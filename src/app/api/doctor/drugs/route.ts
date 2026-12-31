import { NextRequest, NextResponse } from 'next/server'
import prisma from '@/lib/prisma'

export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'

// GET /api/doctor/drugs?q=&category= → 11 款慢病药 6 大医学模块 + 关联 DDI 规则 + 来源角标
// 内地医生学术参考（免 org_code，去零售化）
export async function GET(req: NextRequest) {
  const q = (req.nextUrl.searchParams.get('q') || '').trim()
  const category = (req.nextUrl.searchParams.get('category') || '').trim()

  const where: Record<string, unknown> = { isActive: true, deletedAt: null }
  if (category) where.diseaseCategory = category
  if (q) {
    where.OR = [
      { genericName: { contains: q } },
      { genericNameEn: { contains: q } },
      { hkBrandName: { contains: q } },
      { mainlandBrand: { contains: q } },
      { regNos: { contains: q } },
      { saltForm: { contains: q } },
    ]
  }

  const drugs = await prisma.drugFamily.findMany({
    where,
    orderBy: [{ sortOrder: 'asc' }, { id: 'asc' }],
  })

  // 关联 DDI 规则（医生端渲染 DDI 冲突评级矩阵）
  const ddiRules = await prisma.clinicalRuleDDI.findMany({
    where: { isActive: true },
    orderBy: { ruleCode: 'asc' },
  })

  return NextResponse.json({
    drugs: drugs.map((d) => ({
      id: d.id,
      slug: d.slug,
      diseaseCategory: d.diseaseCategory,
      genericName: d.genericName,
      genericNameEn: d.genericNameEn,
      hkBrandName: d.hkBrandName,
      hkProductName: d.hkProductName,
      mainlandBrand: d.mainlandBrand,
      isOriginator: d.isOriginator,
      manufacturer: d.manufacturer,
      certHolder: d.certHolder,
      regNos: d.regNos,
      legalClass: d.legalClass,
      dosageForm: d.dosageForm,
      techIcon: d.techIcon,
      dosageOptions: d.dosageOptions,
      techSelling: d.techSelling,
      // 6 大医学模块
      identity: d.identity,
      formulation: d.formulation,
      indication: d.indication,
      usage: d.usage,
      adverse: d.adverse,
      interaction: d.interaction,
      // 临床警示
      blackBox: d.blackBox,
      specWarning: d.specWarning,
      storageTemp: d.storageTemp,
      saltForm: d.saltForm,
      dindNotes: d.dindNotes,
      hkRegNoStatus: d.hkRegNoStatus,
      hkRegNoAlt: d.hkRegNoAlt,
      reviewStatus: d.reviewStatus,
    })),
    ddiRules: ddiRules.map((r) => ({
      ruleCode: r.ruleCode,
      riskLevel: r.riskLevel,
      ruleType: r.ruleType,
      drugKeywordA: r.drugKeywordA,
      ingredientKeywordB: r.ingredientKeywordB,
      clinicalMechanism: r.clinicalMechanism,
      suggestedAction: r.suggestedAction,
      sourceRef: r.sourceRef,
    })),
  })
}
