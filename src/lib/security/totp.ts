import { createHmac, randomBytes, timingSafeEqual } from 'crypto'

// TOTP 2FA 安全组件（01 §二 第 7 条）：RFC 6238，Node 原生 crypto 实现，零外部依赖
// 供 AdminUser 可选二次验证使用；完整登录接线见 services/README.md 后续迁移

const STEP = 30 // 30 秒步长
const DIGITS = 6
const BASE32 = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ234567'

function base32Encode(buf: Buffer): string {
  let bits = 0
  let value = 0
  let out = ''
  for (const byte of buf) {
    value = (value << 8) | byte
    bits += 8
    while (bits >= 5) {
      out += BASE32[(value >>> (bits - 5)) & 31]
      bits -= 5
    }
  }
  if (bits > 0) out += BASE32[(value << (5 - bits)) & 31]
  return out
}

function base32Decode(s: string): Buffer {
  const clean = s.toUpperCase().replace(/=+$/, '').replace(/[^A-Z2-7]/g, '')
  let bits = 0
  let value = 0
  const out: number[] = []
  for (const c of clean) {
    value = (value << 5) | BASE32.indexOf(c)
    bits += 5
    if (bits >= 8) {
      out.push((value >>> (bits - 8)) & 0xff)
      bits -= 8
    }
  }
  return Buffer.from(out)
}

/** HMAC-based OTP（RFC 4226）→ 6 位动态码 */
function hotp(key: Buffer, counter: number): string {
  const buf = Buffer.alloc(8)
  buf.writeBigUInt64BE(BigInt(counter))
  const h = createHmac('sha1', key).update(buf).digest()
  const offset = h[h.length - 1] & 0x0f
  const bin = ((h[offset] & 0x7f) << 24) | (h[offset + 1] << 16) | (h[offset + 2] << 8) | h[offset + 3]
  return (bin % 10 ** DIGITS).toString().padStart(DIGITS, '0')
}

/** 生成 TOTP secret（base32，兼容 Google Authenticator / Authy 等） */
export function generateTotpSecret(): string {
  return base32Encode(randomBytes(20))
}

/** 生成 otpauth:// URL（供二维码 + 手动录入） */
export function generateOtpauthUrl(secret: string, account: string, issuer = 'GBALS'): string {
  return `otpauth://totp/${encodeURIComponent(issuer)}:${encodeURIComponent(account)}?secret=${secret}&issuer=${encodeURIComponent(issuer)}&algorithm=SHA1&digits=${DIGITS}&period=${STEP}`
}

/**
 * 校验 TOTP code（常量时间比较，防时序侧信道）
 * @param window 允许的时间窗口（±window 步长，默认 ±1 = 前后 30 秒容错）
 */
export function verifyTotp(secret: string, code: string, window = 1): boolean {
  if (!/^\d{6}$/.test(code)) return false
  const key = base32Decode(secret)
  const counter = Math.floor(Date.now() / 1000 / STEP)
  const input = Buffer.from(code)
  for (let i = -window; i <= window; i++) {
    const expected = Buffer.from(hotp(key, counter + i))
    if (expected.length === input.length && timingSafeEqual(expected, input)) return true
  }
  return false
}
