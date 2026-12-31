import { z } from 'zod'
import { NextResponse } from 'next/server'
import { withRouteHandler } from '@/lib/api-handler'
import { issueChallenge, verifyChallenge } from '@/lib/gate/auth-server'
import { verifyCookie } from '@/lib/gate/cookie-sign'

const COOKIE_NAME = process.env.NODE_ENV === 'production' ? '__Host-gbals_pg' : 'gbals_pg_dev'

// 从 Cookie 读取签名值并提取原始 sessionToken（hmac 校验不过返回 null）
async function readToken(req: Request): Promise<string | null> {
  const cookieHeader = req.headers.get('cookie') || ''
  const match = cookieHeader
    .split(';')
    .map((s) => s.trim())
    .find((s) => s.startsWith(`${COOKIE_NAME}=`))
  if (!match) return null
  const value = match.slice(COOKIE_NAME.length + 1)
  return verifyCookie(value)
}

// GET：下发一次性 challenge nonce（5 分钟有效）
export const GET = withRouteHandler({
  auth: { mode: 'public' },
  handler: async ({ req }) => {
    const token = await readToken(req)
    if (!token) {
      return NextResponse.json(
        { ok: false, error: { code: 'SESSION_INVALID', message: '会话无效，请重新验证机构码' } },
        { status: 401 }
      )
    }
    const result = await issueChallenge(token)
    if (!result.ok) {
      return NextResponse.json(
        { ok: false, error: { code: result.error, message: '会话无效或已过期，请重新验证机构码' } },
        { status: 401 }
      )
    }
    return NextResponse.json({ ok: true, data: { nonce: result.nonce } }, { status: 200 })
  },
})

const ChallengeBodySchema = z.object({ signature: z.string().trim().min(10).max(4096) }).strict()

// POST：客户端 IndexedDB 私钥签名 nonce，服务端公钥验签（sliding 续期 / 失败吊销）
export const POST = withRouteHandler({
  auth: { mode: 'public' },
  bodySchema: ChallengeBodySchema,
  handler: async ({ req, body }) => {
    const token = await readToken(req)
    if (!token) {
      return NextResponse.json(
        { ok: false, error: { code: 'SESSION_INVALID', message: '会话无效，请重新验证机构码' } },
        { status: 401 }
      )
    }
    const result = await verifyChallenge(token, body.signature)
    if (!result.ok) {
      // 验签失败（Cookie 复制/换机）→ 403；无 active challenge / 会话过期 → 401
      const status = result.error === 'CHALLENGE_FAILED' ? 403 : 401
      return NextResponse.json(
        { ok: false, error: { code: result.error, message: '安全校验失败，请重新验证机构码' } },
        { status }
      )
    }
    return NextResponse.json({ ok: true, data: { verified: true } }, { status: 200 })
  },
})
