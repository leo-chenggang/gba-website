import { redirect, notFound } from 'next/navigation'
import prisma from '@/lib/prisma'
import { getPharmacistSession } from '@/lib/pharmacist-auth'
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

  const [drugFamily, sku, candidates] = await Promise.all([
    ticket.drugFamilyId ? prisma.drugFamily.findUnique({ where: { id: ticket.drugFamilyId } }) : null,
    ticket.skuId ? prisma.rightsSku.findUnique({ where: { id: ticket.skuId } }) : null,
    prisma.rightsSku.findMany({ where: { isActive: true }, orderBy: { sortOrder: 'asc' }, take: 50 }),
  ])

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
