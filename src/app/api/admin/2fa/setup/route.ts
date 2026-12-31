import { NextResponse } from 'next/server'
import { generateTotpSecret, generateOtpauthUrl } from '@/lib/security/totp'
import { withRouteHandler } from '@/lib/api-handler'

// 2FA 启用第一步：生成 secret + otpauth URL（此时未启用，等 verify）
export const POST = withRouteHandler({
  auth: { mode: 'admin' },
  handler: async ({ auth }) => {
    const secret = generateTotpSecret()
    const otpauthUrl = generateOtpauthUrl(secret, auth.email || auth.actorId)
    return NextResponse.json({ secret, otpauthUrl })
  },
})
