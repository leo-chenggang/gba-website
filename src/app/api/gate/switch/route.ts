import { NextResponse } from 'next/server'
import { withRouteHandler } from '@/lib/api-handler'
import { revokeSession } from '@/lib/gate/auth-server'
import { verifyCookie } from '@/lib/gate/cookie-sign'

const COOKIE_NAME = process.env.NODE_ENV === 'production' ? '__Host-gbals_pg' : 'gbals_pg_dev'

export const POST = withRouteHandler({
  auth: { mode: 'public' },
  handler: async ({ req }) => {
    const raw = req.cookies.get(COOKIE_NAME)?.value
    const token = raw ? await verifyCookie(raw) : null
    if (token) {
      await revokeSession(token)
    }
    const res = NextResponse.json({ ok: true, data: { switchedOut: true } }, { status: 200 })
    res.headers.set(
      'Set-Cookie',
      `${COOKIE_NAME}=; HttpOnly; SameSite=Lax; Path=/; Max-Age=0`
    )
    return res
  },
})
