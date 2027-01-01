import { z } from 'zod'
import { NextResponse } from 'next/server'
import { withRouteHandler } from '@/lib/api-handler'
import { suspendOrg } from '@/lib/gate/partner-admin'

const BodySchema = z.object({ status: z.enum(['SUSPENDED', 'TERMINATED']) }).strict()

export const POST = withRouteHandler({
  auth: { mode: 'admin', permission: 'partner_org:suspend' },
  bodySchema: BodySchema,
  handler: async ({ body, params, auth }) => {
    await suspendOrg(params.id, body.status, auth.actorId)
    return NextResponse.json({ ok: true, data: { status: body.status } }, { status: 200 })
  },
})
