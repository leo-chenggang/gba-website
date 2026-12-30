import type { Metadata } from 'next'
import prisma from '@/lib/prisma'
import DoctorWorkbench from '@/components/doctor/DoctorWorkbench'

export const metadata: Metadata = {
  title: '医生学术协作 · 港壹医',
  description: '香港注册药品学术参考与药剂师协作工作台（仅供医疗专业人士）',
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
