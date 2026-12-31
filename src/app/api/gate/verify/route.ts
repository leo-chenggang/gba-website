import { z } from 'zod'
import { NextResponse } from 'next/server'
import { withRouteHandler } from '@/lib/api-handler'
import { verifyInstitutionCode } from '@/lib/gate/auth-server'
import { signCookie } from '@/lib/gate/cookie-sign'
import { formatCoBrandText } from '@/lib/cobrand'

const VerifyBodySchema = z
  .object({
    institutionCode: z.string().trim().min(6).max(64),
    deviceKey: z.string().trim().min(8).max(128),
    publicKeyJwk: z.string().trim().max(2048).optional().nullable(),
  })
  .strict()

const COOKIE_NAME = process.env.NODE_ENV === 'production' ? '__Host-gbals_pg' : 'gbals_pg_dev'

function cookieHeader(token: string, codeType: string): string {
  const maxAge = codeType === 'TRIAL_TEMP' ? 86400 : 2592000
  const secure = process.env.NODE_ENV === 'production' ? '; Secure' : ''
  return `${COOKIE_NAME}=${token}; HttpOnly; SameSite=Lax; Path=/; Max-Age=${maxAge}${secure}`
}

export const POST = withRouteHandler({
  auth: { mode: 'public' },
  bodySchema: VerifyBodySchema,
  handler: async ({ body, req }) => {
    const result = await verifyInstitutionCode(body.institutionCode, body.deviceKey, body.publicKeyJwk ?? null)

    if (!result.ok) {
      const status = result.errorCode === 'DEVICE_LIMIT_REACHED' ? 403 : 401
      const res = NextResponse.json(
        { ok: false, error: { code: result.errorCode, message: result.message } },
        { status }
      )
      return res
    }

    const orgName = result.org?.displayName ?? ''
    const res = NextResponse.json(
      {
        ok: true,
        data: {
          orgId: result.org?.id,
          orgName,
          shortName: result.org?.shortName,
          coBrandEnabled: result.org?.coBrandEnabled,
          coBrandText: formatCoBrandText(orgName),
          maxDevices: result.maxDevices,
          codeType: result.codeType,
        },
      },
      { status: 200 }
    )
    const signedToken = await signCookie(result.sessionToken!)
    res.headers.set('Set-Cookie', cookieHeader(signedToken, result.codeType ?? 'FORMAL_CUSTOMER'))
    return res
  },
})
