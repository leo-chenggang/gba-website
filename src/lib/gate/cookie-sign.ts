// Edge / Node 共用 Cookie 签名工具（仅 Web Crypto，严禁 node:crypto / Prisma）
// P3_01 §3.4：Cookie payload 仅含不透明 sessionToken + HMAC 签名，不含任何业务/机构码明文

function getSecret(): string {
  const secret = process.env.EDGE_COOKIE_SECRET
  if (!secret || secret.length < 16) {
    if (process.env.NODE_ENV === 'production') {
      throw new Error('EDGE_COOKIE_SECRET 未配置（生产环境必须 ≥16 字节，用于 Edge Cookie HMAC 签名）')
    }
    return 'dev-edge-cookie-secret-0123456789'
  }
  return secret
}

async function hmac(data: string): Promise<string> {
  const enc = new TextEncoder()
  const key = await crypto.subtle.importKey(
    'raw',
    enc.encode(getSecret()),
    { name: 'HMAC', hash: 'SHA-256' },
    false,
    ['sign']
  )
  const sig = await crypto.subtle.sign('HMAC', key, enc.encode(data))
  return Array.from(new Uint8Array(sig))
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('')
}

/** 签名：返回 `<sessionToken>.<hmac32>` */
export async function signCookie(token: string): Promise<string> {
  const h = await hmac(token)
  return `${token}.${h.slice(0, 32)}`
}

/** 校验：hmac 匹配则返回原始 sessionToken，否则 null（常量时间比较） */
export async function verifyCookie(cookieValue: string): Promise<string | null> {
  const idx = cookieValue.lastIndexOf('.')
  if (idx < 0) return null
  const token = cookieValue.slice(0, idx)
  const provided = cookieValue.slice(idx + 1)
  const expected = (await hmac(token)).slice(0, 32)
  if (provided.length !== expected.length) return null
  let diff = 0
  for (let i = 0; i < provided.length; i++) diff |= provided.charCodeAt(i) ^ expected.charCodeAt(i)
  return diff === 0 ? token : null
}
