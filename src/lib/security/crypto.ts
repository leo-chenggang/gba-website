import { createCipheriv, createDecipheriv, createHmac, randomBytes } from 'crypto'

// AES-256-GCM 对称加密 + HMAC 防篡改（01 §七：敏感字段加密存储）
// 用于加密敏感字段（OAuth token、PII 等）；密钥从环境变量 ENCRYPTION_KEY 读（64 hex = 32 bytes）

function getKey(): Buffer {
  const key = process.env.ENCRYPTION_KEY
  if (!key) throw new Error('ENCRYPTION_KEY 未配置（64 位 hex 字符串）')
  return Buffer.from(key, 'hex')
}

/** 加密：返回 `iv.tag.ciphertext`（base64 三段，含认证标签防篡改） */
export function encrypt(plaintext: string): string {
  const key = getKey()
  const iv = randomBytes(12)
  const cipher = createCipheriv('aes-256-gcm', key, iv)
  const enc = Buffer.concat([cipher.update(plaintext, 'utf8'), cipher.final()])
  const tag = cipher.getAuthTag()
  return `${iv.toString('base64')}.${tag.toString('base64')}.${enc.toString('base64')}`
}

/** 解密：标签不匹配（被篡改）时抛错，绝不返回错误明文 */
export function decrypt(payload: string): string {
  const [ivB64, tagB64, encB64] = payload.split('.')
  if (!ivB64 || !tagB64 || !encB64) throw new Error('密文格式非法')
  const key = getKey()
  const decipher = createDecipheriv('aes-256-gcm', key, Buffer.from(ivB64, 'base64'))
  decipher.setAuthTag(Buffer.from(tagB64, 'base64'))
  const dec = Buffer.concat([decipher.update(Buffer.from(encB64, 'base64')), decipher.final()])
  return dec.toString('utf8')
}

/** HMAC-SHA256 签名（防篡改，用于 webhook/回调校验） */
export function hmacSign(data: string): string {
  return createHmac('sha256', getKey()).update(data).digest('hex')
}
