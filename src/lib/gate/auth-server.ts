import crypto from 'node:crypto'
import { createPublicKey, verify as verifyCrypto } from 'node:crypto'
import prisma from '@/lib/prisma'
import { withTransaction } from '@/lib/prisma'
import {
  normalizeCode,
  hashCode,
  generateSessionToken,
  hashSessionToken,
} from './code'

// ════════════════════════════════════════════════════════════════
// P3_01 / P3_03 机构码鉴权权威服务层（Node Runtime，权威查库）
// 零明文：codeHash / sessionTokenHash 仅存 HMAC-SHA256 / SHA-256 哈希
// SQLite 无 FOR UPDATE：设备席位计数用 withTransaction 单写连接串行化
// ════════════════════════════════════════════════════════════════

const TTL_BY_TYPE: Record<string, { idleDays: number; absoluteDays: number; maxDevices: number }> = {
  FORMAL_EMPLOYEE: { idleDays: 14, absoluteDays: 90, maxDevices: 2 },
  FORMAL_CUSTOMER: { idleDays: 30, absoluteDays: 180, maxDevices: 2 },
  TRIAL_TEMP: { idleDays: 1, absoluteDays: 7, maxDevices: 1 },
}

export interface VerifyResult {
  ok: boolean
  errorCode?: 'CODE_INVALID_OR_UNAVAILABLE' | 'DEVICE_LIMIT_REACHED'
  message?: string
  org?: {
    id: string
    displayName: string
    shortName: string
    coBrandEnabled: boolean
    coBrandRoleText: string | null
  }
  sessionToken?: string
  maxDevices?: number
  codeType?: string
}

export async function verifyInstitutionCode(
  institutionCode: string,
  deviceKey: string,
  publicKeyJwk?: string | null
): Promise<VerifyResult> {
  const normalized = normalizeCode(institutionCode)
  if (normalized.length < 6) {
    return { ok: false, errorCode: 'CODE_INVALID_OR_UNAVAILABLE', message: '机构码格式不正确' }
  }

  const codeHash = hashCode(normalized)
  const code = await prisma.partnerAccessCode.findUnique({
    where: { codeHash },
    include: { org: true },
  })

  const now = new Date()
  const invalid = (): VerifyResult => ({
    ok: false,
    errorCode: 'CODE_INVALID_OR_UNAVAILABLE',
    message: '机构码无效或暂不可用，请核对后重试或致电港壹医客服。',
  })

  if (!code) return invalid()
  if (code.status !== 'ACTIVE') return invalid()
  if (code.expiresAt && code.expiresAt <= now) return invalid()
  if (code.org.status !== 'ACTIVE') return invalid()
  if (code.org.contractEnd && code.org.contractEnd <= now) return invalid()
  if (code.maxTotalUses != null && code.usedCount >= code.maxTotalUses) return invalid()

  const ttl = TTL_BY_TYPE[code.codeType] ?? TTL_BY_TYPE.FORMAL_CUSTOMER
  const maxDevices = code.singleDeviceLock ? 1 : code.maxActiveDevices

  // 设备席位检查 + 幂等复用（同 deviceKeyHash 重复核验不占新名额）
  const deviceKeyHash = hashSessionToken(deviceKey)
  const sessionToken = generateSessionToken()
  const sessionTokenHash = hashSessionToken(sessionToken)
  const idleExpiresAt = new Date(now.getTime() + ttl.idleDays * 86400_000)
  const absoluteExpiresAt = new Date(now.getTime() + ttl.absoluteDays * 86400_000)

  try {
    await withTransaction(async (tx) => {
      // E-04: FOR UPDATE 行锁 —— 串行化同一机构码的设备席位抢占，防并发穿透 maxActiveDevices
      await tx.$executeRaw`SELECT id FROM "PartnerAccessCode" WHERE id = ${code.id} FOR UPDATE`

      const existing = await tx.partnerDeviceSession.findFirst({
        where: { accessCodeId: code.id, deviceKeyHash, revokedAt: null },
      })
      if (existing) {
        // 幂等复用：刷新 lastSeen 与 idleExpiresAt，不重复占名额
        await tx.partnerDeviceSession.update({
          where: { id: existing.id },
          data: { lastSeenAt: now, idleExpiresAt },
        })
        return
      }

      const activeCount = await tx.partnerDeviceSession.count({
        where: {
          accessCodeId: code.id,
          revokedAt: null,
          absoluteExpiresAt: { gt: now },
        },
      })
      if (activeCount >= maxDevices) {
        throw new DeviceLimitError()
      }

      await tx.partnerDeviceSession.create({
        data: {
          accessCodeId: code.id,
          orgId: code.orgId,
          sessionTokenHash,
          deviceKeyHash,
          publicKeyJwk,
          idleExpiresAt,
          absoluteExpiresAt,
        },
      })
      await tx.partnerAccessCode.update({
        where: { id: code.id },
        data: { usedCount: { increment: 1 } },
      })
      await tx.partnerAccessAuditLog.create({
        data: {
          orgId: code.orgId,
          accessCodeId: code.id,
          event: 'DEVICE_SESSION_CREATED',
          actorType: 'CUSTOMER',
          codeHint: code.codeLast4,
        },
      })
    })
  } catch (err) {
    if (err instanceof DeviceLimitError) {
      return {
        ok: false,
        errorCode: 'DEVICE_LIMIT_REACHED',
        message: `当前机构码已超过最多 ${maxDevices} 台绑定设备限制`,
        maxDevices,
      }
    }
    throw err
  }

  return {
    ok: true,
    org: {
      id: code.orgId,
      displayName: code.org.displayName,
      shortName: code.org.shortName,
      coBrandEnabled: code.org.coBrandEnabled,
      coBrandRoleText: code.org.coBrandRoleText,
    },
    sessionToken,
    maxDevices,
    codeType: code.codeType,
  }
}

class DeviceLimitError extends Error {}

// 权威校验会话（第二层 Node 权威查库，绝不单独信任 cookie）
export async function resolveSession(token: string): Promise<{
  orgId: string
  orgName: string
  shortName: string
  coBrandEnabled: boolean
} | null> {
  const tokenHash = hashSessionToken(token)
  const session = await prisma.partnerDeviceSession.findUnique({
    where: { sessionTokenHash: tokenHash },
    include: { org: true, accessCode: true },
  })
  if (!session) return null
  const now = new Date()
  if (session.revokedAt) return null
  if (session.idleExpiresAt <= now || session.absoluteExpiresAt <= now) return null
  if (session.org.status !== 'ACTIVE') return null
  if (session.accessCode.status !== 'ACTIVE') return null
  return {
    orgId: session.orgId,
    orgName: session.org.displayName,
    shortName: session.org.shortName,
    coBrandEnabled: session.org.coBrandEnabled,
  }
}

// 吊销会话（切换/退出机构）
export async function revokeSession(token: string): Promise<void> {
  const tokenHash = hashSessionToken(token)
  await prisma.partnerDeviceSession.updateMany({
    where: { sessionTokenHash: tokenHash },
    data: { revokedAt: new Date(), revokeReason: 'USER_SWITCH' },
  })
}

// ════════════════════════════════════════════════════════════════
// P3_01 §1.4 Challenge-Response（ECDSA P-256 私钥持有证明）
// 时机：24h 首次活跃 / 高敏感操作前 / 软信号漂移
// 流程：服务端下发 nonce → 客户端 IndexedDB 私钥签名 → 服务端 Web Crypto 验签
// ════════════════════════════════════════════════════════════════

/** 下发 challenge nonce（一次性，5 分钟有效） */
export async function issueChallenge(
  token: string
): Promise<{ ok: boolean; nonce?: string; error?: string }> {
  const tokenHash = hashSessionToken(token)
  const session = await prisma.partnerDeviceSession.findUnique({
    where: { sessionTokenHash: tokenHash },
  })
  if (!session || session.revokedAt) return { ok: false, error: 'SESSION_INVALID' }
  const now = new Date()
  if (session.absoluteExpiresAt <= now || session.idleExpiresAt <= now) {
    return { ok: false, error: 'SESSION_EXPIRED' }
  }
  if (!session.publicKeyJwk) return { ok: false, error: 'NO_PUBLIC_KEY' }

  const nonce = crypto.randomBytes(32).toString('base64url')
  await prisma.partnerDeviceSession.update({
    where: { id: session.id },
    data: {
      challengeNonce: nonce,
      challengeNonceExpiresAt: new Date(now.getTime() + 5 * 60_000),
    },
  })
  return { ok: true, nonce }
}

/** 验签 challenge：成功 sliding 续期 + 清 nonce；失败吊销会话（判定 Cookie 复制/换机） */
export async function verifyChallenge(
  token: string,
  signature: string
): Promise<{ ok: boolean; error?: string }> {
  const tokenHash = hashSessionToken(token)
  const session = await prisma.partnerDeviceSession.findUnique({
    where: { sessionTokenHash: tokenHash },
    include: { accessCode: true },
  })
  const now = new Date()
  if (!session || session.revokedAt) return { ok: false, error: 'SESSION_INVALID' }
  if (session.absoluteExpiresAt <= now || session.idleExpiresAt <= now) {
    return { ok: false, error: 'SESSION_EXPIRED' }
  }
  if (!session.challengeNonce || !session.challengeNonceExpiresAt || session.challengeNonceExpiresAt <= now) {
    return { ok: false, error: 'NO_ACTIVE_CHALLENGE' }
  }
  if (!session.publicKeyJwk) return { ok: false, error: 'NO_PUBLIC_KEY' }

  let verified = false
  try {
    const pubKey = createPublicKey({ key: JSON.parse(session.publicKeyJwk), format: 'jwk' })
    // ECDSA P-256 + SHA-256，客户端 Web Crypto 签名为 IEEE P1363（r||s，64 字节）
    verified = verifyCrypto(
      'sha256',
      Buffer.from(session.challengeNonce, 'utf8'),
      { key: pubKey, dsaEncoding: 'ieee-p1363' },
      Buffer.from(signature, 'base64url')
    )
  } catch {
    verified = false
  }

  if (!verified) {
    // 验签失败：判定 Cookie 复制 / 换机 → 立即吊销会话（§1.4）
    await prisma.partnerDeviceSession.update({
      where: { id: session.id },
      data: { revokedAt: now, revokeReason: 'CHALLENGE_FAILED' },
    })
    return { ok: false, error: 'CHALLENGE_FAILED' }
  }

  // 成功：sliding 续期 + 清 nonce + 更新 lastChallengeAt
  const ttl = TTL_BY_TYPE[session.accessCode.codeType] ?? TTL_BY_TYPE.FORMAL_CUSTOMER
  await prisma.partnerDeviceSession.update({
    where: { id: session.id },
    data: {
      challengeNonce: null,
      challengeNonceExpiresAt: null,
      lastChallengeAt: now,
      idleExpiresAt: new Date(now.getTime() + ttl.idleDays * 86400_000),
    },
  })
  return { ok: true }
}
