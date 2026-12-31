import { NextResponse } from 'next/server'
import { withRouteHandler } from '@/lib/api-handler'
import { kickDevice } from '@/lib/gate/partner-admin'

export const POST = withRouteHandler({
  auth: { mode: 'admin', roles: ['SUPER_ADMIN', 'ADMIN'] },
  handler: async ({ params, auth }) => {
    await kickDevice(params.id, auth.actorId)
    return NextResponse.json({ ok: true, data: { kicked: true } }, { status: 200 })
  },
})
