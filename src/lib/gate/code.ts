import crypto from 'node:crypto'

// ════════════════════════════════════════════════════════════════
// P3_01 / P3_03 机构码编码与零明文存储工具
// Base31 无歧义字符集（剔除 0/O/1/I/L）+ HMAC-SHA256(pepper) 哈希 + 常量时间比较
// ════════════════════════════════════════════════════════════════

export const BASE31_ALPHABET = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789'

// 输入归一化：trim + 大写 + 去掉空格/连字符/下划线
export function normalizeCode(input: string): string {
  return input.trim().toUpperCase().replace(/[\s\-_]/g, '')
}

function getPepper(): string {
  const pepper = process.env.PARTNER_CODE_PEPPER
  if (!pepper || pepper.length < 32) {
    // 开发环境回退固定 pepper（生产必须由环境变量提供，见 P3_00 §三）
    return process.env.NODE_ENV === 'production'
      ? (() => {
          throw new Error('PARTNER_CODE_PEPPER 未配置（生产环境必须 ≥32 字节）')
        })()
      : 'dev-partner-code-pepper-0123456789abcdef'
  }
  return pepper
}

export function hashCode(code: string): string {
  return crypto
    .createHmac('sha256', getPepper())
    .update(normalizeCode(code), 'utf8')
    .digest('hex')
}

export function timingSafeEqual(a: string, b: string): boolean {
  const ba = Buffer.from(a, 'hex')
  const bb = Buffer.from(b, 'hex')
  if (ba.length !== bb.length) return false
  return crypto.timingSafeEqual(ba, bb)
}

// 生成不透明 Session Token（256-bit CSPRNG）
export function generateSessionToken(): string {
  return crypto.randomBytes(32).toString('base64url')
}

export function hashSessionToken(token: string): string {
  return crypto.createHash('sha256').update(token, 'utf8').digest('hex')
}

// 生成一次性明文机构码（后台发码时使用；仅展示一次）
export function generateCode(prefix: string, groupLen = 4, groups = 2): string {
  const rand = (len: number): string => {
    const bytes = crypto.randomBytes(len)
    let out = ''
    for (let i = 0; i < len; i++) {
      out += BASE31_ALPHABET[bytes[i] % BASE31_ALPHABET.length]
    }
    return out
  }
  const parts = [prefix]
  for (let i = 0; i < groups; i++) parts.push(rand(groupLen))
  return parts.join('-')
}

// 生成 GB-YYYYMMDD-XXXX 单号（P2_08）
export function generateOrderRefNo(now = new Date()): string {
  const hk = new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Asia/Hong_Kong',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).format(now)
  const ymd = hk.replace(/-/g, '')
  const suffix = crypto.randomBytes(2).toString('hex').toUpperCase()
  return `GB-${ymd}-${suffix}`
}
