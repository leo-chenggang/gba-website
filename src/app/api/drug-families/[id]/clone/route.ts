import { NextResponse } from 'next/server'
import { drugFamilyService } from '@/lib/services/drug-family.service'
import { withRouteHandler } from '@/lib/api-handler'

// 一键克隆（04 §3.3）：DrugFamily → DRAFT 副本
export const POST = withRouteHandler({
  auth: { mode: 'admin' },
  handler: async ({ params, auth, requestId }) => {
    const { id } = params
    const clone = await drugFamilyService.clone(Number(id), { requestId, auth })
    return NextResponse.json(clone, { status: 201 })
  },
})
