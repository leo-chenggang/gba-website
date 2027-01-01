import { z } from 'zod'
import { NextResponse } from 'next/server'
import { withRouteHandler } from '@/lib/api-handler'
import { issueTrialCode } from '@/lib/gate/partner-admin'

const BodySchema = z.object({ ttlHours: z.union([z.literal(24), z.literal(72), z.literal(168)]) }).strict()

export const POST = withRouteHandler({
  auth: { mode: 'admin', permission: 'partner_code:issue_trial' },
  bodySchema: BodySchema,
  handler: async ({ body, params, auth }) => {
    const issued = await issueTrialCode(params.id, body.ttlHours, auth.actorId)
    // 明文码仅在此次响应返回一次，之后服务端不再返回
    return NextResponse.json({ ok: true, data: { code: issued.code, expiresAt: issued.expiresAt } }, { status: 201 })
  },
})
