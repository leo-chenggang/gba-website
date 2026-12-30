import { redirect, notFound } from 'next/navigation'
import { cookies } from 'next/headers'
import prisma from '@/lib/prisma'
import { getPharmacistSession } from '@/lib/pharmacist-auth'
import { getOrgByCode, parseAllowedSkuIds } from '@/lib/org-theme'
import { validateSkuBundle } from '@/lib/rag/sync'
import PharmacistTicketDetail from '@/components/pharmacist/PharmacistTicketDetail'

export const dynamic = 'force-dynamic'

export default async function PharmacistTicketDetailPage({
  params,
}: {
  params: Promise<{ ticketNo: string }>
}) {
  const session = await getPharmacistSession()
  if (!session) redirect('/pharmacist/login')

  const { ticketNo } = await params
  const ticket = await prisma.consultationTicket.findUnique({ where: { ticketNo } })
  if (!ticket) notFound()

  const cookieStore = await cookies()
  const org = await getOrgByCode(ticket.orgCode || cookieStore.get('org_code')?.value)
  const allowedSkuIds = parseAllowedSkuIds(org?.allowedSkuIds)

  const [drugFamily, sku, rawCandidates] = await Promise.all([
    ticket.drugFamilyId ? prisma.drugFamily.findUnique({ where: { id: ticket.drugFamilyId } }) : null,
    ticket.skuId ? prisma.rightsSku.findUnique({ where: { id: ticket.skuId } }) : null,
    prisma.rightsSku.findMany({
      where: { isActive: true, ...(allowedSkuIds ? { id: { in: allowedSkuIds } } : {}) },
      orderBy: { sortOrder: 'asc' },
      take: 50,
    }),
  ])

  // M-P4 实时 DDI 警告：候选包自身命中高危冲突 → 标记 ruleCode，前端推送器展示警告徽章
  const candidates = await Promise.all(
    rawCandidates.map(async (c) => {
      const chk = await validateSkuBundle(c.drugFamilyId, c.supplement, c.otc, c.bundledItemsJson)
      return {
        ...c,
        ddiWarning: chk.conflictRules.length ? chk.conflictRules.map((r) => r.ruleCode).slice(0, 2) : null,
      }
    })
  )

  let riskTags: unknown[] = []
  let messages: unknown[] = []
  try {
    riskTags = JSON.parse(ticket.riskTagsJson || '[]')
  } catch {
    riskTags = []
  }
  try {
    messages = JSON.parse(ticket.messagesJson || '[]')
  } catch {
    messages = []
  }

  return (
    <PharmacistTicketDetail
      ticket={JSON.parse(JSON.stringify(ticket))}
      drugFamily={drugFamily ? JSON.parse(JSON.stringify(drugFamily)) : null}
      sku={sku ? JSON.parse(JSON.stringify(sku)) : null}
      riskTags={riskTags}
      messages={messages}
      candidates={JSON.parse(JSON.stringify(candidates))}
      currentPharmacistId={session.id}
    />
  )
}
