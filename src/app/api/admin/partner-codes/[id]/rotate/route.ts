import { z } from 'zod'
import { NextResponse } from 'next/server'
import { withRouteHandler } from '@/lib/api-handler'
import { rotateCode } from '@/lib/gate/partner-admin'

const BodySchema = z.object({ mode: z.enum(['immediate', 'grace72h']) }).strict()

export const POST = withRouteHandler({
  auth: { mode: 'admin', permission: 'partner_code:rotate' },
  bodySchema: BodySchema,
  handler: async ({ body, params, auth }) => {
    const rotated = await rotateCode(params.id, body.mode, auth.actorId)
    // 新码明文仅在此次响应返回一次
    return NextResponse.json({ ok: true, data: { code: rotated.code, expiresAt: rotated.expiresAt } }, { status: 200 })
  },
})
