import type { Metadata } from 'next'
import prisma from '@/lib/prisma'
import DoctorWorkbench from '@/components/doctor/DoctorWorkbench'
import { buildAlternates } from '@/lib/seo/metadata'

export const metadata: Metadata = {
  title: '内地医生学术协作平台 | 港壹医',
  description: '本平台仅面向医疗专业人士，提供学术检索与协作参考，不构成诊疗建议。',
  alternates: buildAlternates('/doctor'),
}

export const dynamic = 'force-dynamic'

export default async function DoctorPage() {
  const drugs = await prisma.drugFamily.findMany({
    where: { isActive: true },
    orderBy: [{ sortOrder: 'asc' }, { id: 'asc' }],
  })
  const ddiRules = await prisma.clinicalRuleDDI.findMany({
    where: { isActive: true },
    orderBy: { ruleCode: 'asc' },
  })

  return (
    <DoctorWorkbench
      drugs={JSON.parse(JSON.stringify(drugs))}
      ddiRules={JSON.parse(JSON.stringify(ddiRules))}
    />
  )
}
