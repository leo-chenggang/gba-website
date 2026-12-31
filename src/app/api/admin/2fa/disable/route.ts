import { NextResponse } from 'next/server'
import prisma from '@/lib/prisma'
import { withRouteHandler } from '@/lib/api-handler'
import { writeAdminAuditLog } from '@/lib/audit-log'

// 2FA 禁用：清 secret + 关 totpEnabled
export const POST = withRouteHandler({
  auth: { mode: 'admin' },
  handler: async ({ auth, requestId }) => {
    await prisma.adminUser.update({
      where: { id: auth.actorId },
      data: { totpSecretEnc: null, totpEnabled: false },
    })
    await writeAdminAuditLog({ requestId, auth, action: '2FA_DISABLE', resourceType: 'AdminUser', resourceId: auth.actorId })
    return NextResponse.json({ ok: true })
  },
})
