import { z } from 'zod'
import { NextResponse } from 'next/server'
import { withRouteHandler } from '@/lib/api-handler'
import { issueBatchCodes } from '@/lib/gate/partner-admin'

const BodySchema = z.object({ count: z.number().int().min(1).max(500) }).strict()

export const POST = withRouteHandler({
  auth: { mode: 'admin', permission: 'partner_code:issue_batch' },
  bodySchema: BodySchema,
  handler: async ({ body, params, auth }) => {
    const codes = await issueBatchCodes(params.id, body.count, auth.actorId)
    // 明文码列表仅在此次响应返回，前端一次性 CSV 下载不落盘
    return NextResponse.json({ ok: true, data: { codes } }, { status: 201 })
  },
})
