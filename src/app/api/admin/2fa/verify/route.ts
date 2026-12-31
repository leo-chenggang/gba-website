import { NextResponse } from 'next/server'
import prisma from '@/lib/prisma'
import { verifyTotp } from '@/lib/security/totp'
import { encrypt } from '@/lib/security/crypto'
import { withRouteHandler } from '@/lib/api-handler'
import { writeAdminAuditLog } from '@/lib/audit-log'

// 2FA 启用第二步：验证动态码 → 加密存 secret + 开启 totpEnabled
export const POST = withRouteHandler({
  auth: { mode: 'admin' },
  handler: async ({ req, auth, requestId }) => {
    const b = await req.json()
    const { secret, code } = b as { secret?: string; code?: string }
    if (!secret || !code) return NextResponse.json({ error: '缺少参数' }, { status: 400 })
    if (!verifyTotp(secret, code)) return NextResponse.json({ error: '动态验证码错误' }, { status: 401 })
    await prisma.adminUser.update({
      where: { id: auth.actorId },
      data: { totpSecretEnc: encrypt(secret), totpEnabled: true, tokenVersion: { increment: 1 } },
    })
    await writeAdminAuditLog({ requestId, auth, action: '2FA_ENABLE', resourceType: 'AdminUser', resourceId: auth.actorId })
    return NextResponse.json({ ok: true })
  },
})
