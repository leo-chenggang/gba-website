import { describe, it, expect, beforeAll, afterAll } from 'vitest'
import { generateKeyPairSync, sign, KeyObject } from 'node:crypto'
import prisma from '@/lib/prisma'
import { issueTrialCode } from '@/lib/gate/partner-admin'
import { verifyInstitutionCode, issueChallenge, verifyChallenge } from '@/lib/gate/auth-server'
import { hashSessionToken } from '@/lib/gate/code'

// P3_01 §1.4 Challenge-Response 闭环测试
// 客户端：ECDSA P-256 密钥对（extractable:false 存 IndexedDB），公钥上报，私钥签名 nonce

const UNIQ = Date.now().toString(36)

function genKeyPair(): { jwk: Record<string, unknown>; privateKey: KeyObject } {
  const { publicKey, privateKey } = generateKeyPairSync('ec', { namedCurve: 'P-256' })
  return { jwk: publicKey.export({ format: 'jwk' }) as unknown as Record<string, unknown>, privateKey }
}

describe('P3_01 challenge-response 闭环', () => {
  let orgId = ''

  beforeAll(async () => {
    const org = await prisma.partnerOrganization.create({
      data: { displayName: `challenge-${UNIQ}`, slug: `ch-${UNIQ}`, status: 'ACTIVE' },
    })
    orgId = org.id
  })

  afterAll(async () => {
    await prisma.partnerDeviceSession.deleteMany({ where: { orgId } })
    await prisma.partnerAccessAuditLog.deleteMany({ where: { orgId } })
    await prisma.partnerAccessCode.deleteMany({ where: { orgId } })
    await prisma.partnerOrganization.deleteMany({ where: { id: orgId } })
    await prisma.$disconnect()
  })

  it('验码上报公钥 → 下发 nonce → 签名验签成功 → nonce 清除 + sliding 续期', async () => {
    const issued = await issueTrialCode(orgId, 24, 'test-admin')
    const { jwk, privateKey } = genKeyPair()

    const res = await verifyInstitutionCode(issued.code, `dev-${UNIQ}-1`, JSON.stringify(jwk))
    expect(res.ok).toBe(true)
    const token = res.sessionToken!

    const stored = await prisma.partnerDeviceSession.findFirst({ where: { orgId } })
    expect(stored!.publicKeyJwk).toBeTruthy()

    const ch = await issueChallenge(token)
    expect(ch.ok).toBe(true)
    expect(ch.nonce).toBeTruthy()

    // 客户端签名（IEEE P1363 r||s 64 字节）
    const sig = sign('sha256', Buffer.from(ch.nonce!, 'utf8'), { key: privateKey, dsaEncoding: 'ieee-p1363' })
    const sigB64 = Buffer.from(sig).toString('base64url')

    const v = await verifyChallenge(token, sigB64)
    expect(v.ok).toBe(true)

    const after = await prisma.partnerDeviceSession.findFirst({ where: { orgId } })
    expect(after!.challengeNonce).toBeNull()
    expect(after!.lastChallengeAt).toBeTruthy()
  })

  it('验签失败 → 吊销会话（判定 Cookie 复制/换机）', async () => {
    const issued = await issueTrialCode(orgId, 24, 'test-admin')
    const { jwk } = genKeyPair()
    const res = await verifyInstitutionCode(issued.code, `dev-${UNIQ}-2`, JSON.stringify(jwk))
    expect(res.ok).toBe(true)
    const token = res.sessionToken!
    const tokenHash = hashSessionToken(token)

    await issueChallenge(token)
    // 错误签名（不是用对应私钥签的）
    const wrongKey = genKeyPair()
    const wrongSig = sign('sha256', Buffer.from('wrong-nonce', 'utf8'), { key: wrongKey.privateKey, dsaEncoding: 'ieee-p1363' })
    const bad = await verifyChallenge(token, Buffer.from(wrongSig).toString('base64url'))
    expect(bad.ok).toBe(false)

    const session = await prisma.partnerDeviceSession.findUnique({ where: { sessionTokenHash: tokenHash } })
    expect(session!.revokedAt).toBeTruthy()
    expect(session!.revokeReason).toBe('CHALLENGE_FAILED')
  })
})
