import { redirect } from 'next/navigation'
import { getPartnerSession } from '@/lib/partner-auth'
import ComplianceDoc from '@/components/frontend/ComplianceDoc'

export const dynamic = 'force-dynamic'

export default async function PartnerCompliancePage() {
  const session = await getPartnerSession()
  if (!session) redirect('/compliance/partner/login')

  return <ComplianceDoc companyName={session.companyName} />
}
