import { NextResponse } from 'next/server'
import { withRouteHandler } from '@/lib/api-handler'
import { listDevices } from '@/lib/gate/partner-admin'

export const GET = withRouteHandler({
  auth: { mode: 'admin', roles: ['SUPER_ADMIN', 'ADMIN'] },
  handler: async ({ params }) => {
    const devices = await listDevices(params.id)
    // 脱敏：仅返回 deviceKeyHash 前 8 位，不含任何患者隐私/处方明细
    const masked = devices.map((d) => ({
      id: d.id,
      deviceHint: d.deviceKeyHash.slice(0, 8),
      codeLast4: d.accessCode?.codeLast4 ?? '',
      codeType: d.accessCode?.codeType ?? '',
      lastSeenAt: d.lastSeenAt,
      idleExpiresAt: d.idleExpiresAt,
      absoluteExpiresAt: d.absoluteExpiresAt,
    }))
    return NextResponse.json({ ok: true, data: { devices: masked, total: masked.length } }, { status: 200 })
  },
})
