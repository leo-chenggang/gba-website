import { z } from 'zod'
import { withRouteHandler } from '@/lib/api-handler'
import { listCodes } from '@/lib/gate/partner-admin'

const QuerySchema = z.object({ orgId: z.string().min(1) })

// GET /api/admin/partner-codes?orgId=XXX → 机构码列表（脱敏）
export const GET = withRouteHandler({
  auth: { mode: 'admin', permission: 'partner_code:read' },
  querySchema: QuerySchema,
  handler: async ({ query }) => {
    const codes = await listCodes(query.orgId)
    return { codes }
  },
})
