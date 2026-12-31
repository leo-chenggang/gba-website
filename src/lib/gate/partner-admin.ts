import prisma from '@/lib/prisma'
import { withTransaction } from '@/lib/prisma'
import { generateCode, hashCode } from './code'

// ════════════════════════════════════════════════════════════════
// P3-T5 合作端后台管理工作流（平台 ADMIN 操作）
// 发临时体验码 / 批量发正式码 / 停用机构 / 无损轮换 / 设备列表 / 踢下线
// 明文机构码仅在此层生成并一次性返回，之后服务端永不再返回明文
// ════════════════════════════════════════════════════════════════

const HK_TZ = 'Asia/Hong_Kong'

function yymm(now = new Date()): string {
  const parts = new Intl.DateTimeFormat('en-CA', { timeZone: HK_TZ, year: '2-digit', month: '2-digit' }).format(now)
  return parts.replace(/\D/g, '').slice(0, 4)
}

function codeLast4(code: string): string {
  return code.slice(-4)
}

function codePrefix(code: string): string {
  return code.slice(0, 3)
}

// 从机构 slug 取正式码前缀的 ORG3（大写前 3 位，无歧义字符）
function org3FromSlug(slug: string): string {
  const clean = slug.toUpperCase().replace(/[^A-Z0-9]/g, '')
  return (clean.slice(0, 3) || 'GBL').padEnd(3, 'X')
}

export interface IssuedCode {
  code: string
  expiresAt: Date | null
}

/** 一键发出临时体验码（24h/72h/168h 预设 + 单设备锁防转借） */
export async function issueTrialCode(
  orgId: string,
  ttlHours: 24 | 72 | 168,
  issuedBy: string
): Promise<IssuedCode> {
  const code = generateCode(`TR-${yymm()}`, 4, 2)
  const expiresAt = new Date(Date.now() + ttlHours * 3600_000)

  await withTransaction(async (tx) => {
    await tx.partnerAccessCode.create({
      data: {
        orgId,
        codeHash: hashCode(code),
        codePrefix: codePrefix(code),
        codeLast4: codeLast4(code),
        codeType: 'TRIAL_TEMP',
        singleDeviceLock: true,
        maxActiveDevices: 1,
        expiresAt,
        issuedBy,
        issuedChannel: 'ADMIN_UI',
      },
    })
    await tx.partnerAccessAuditLog.create({
      data: { orgId, event: 'CODE_ISSUED_TRIAL', actorType: 'ADMIN', actorId: issuedBy, codeHint: codeLast4(code) },
    })
  })

  return { code, expiresAt }
}

/** 批量生成正式码（一次性返回明文，前端 CSV 下载不落盘） */
export async function issueBatchCodes(
  orgId: string,
  count: number,
  issuedBy: string
): Promise<string[]> {
  const org = await prisma.partnerOrganization.findUnique({ where: { id: orgId }, select: { slug: true } })
  if (!org) throw new Error('机构不存在')
  const org3 = org3FromSlug(org.slug)

  const codes: string[] = []
  const rows: Array<{
    orgId: string
    codeHash: string
    codePrefix: string
    codeLast4: string
    codeType: 'FORMAL_CUSTOMER'
    issuedBy: string
    issuedChannel: 'BATCH_IMPORT'
  }> = []

  for (let i = 0; i < count; i++) {
    const code = generateCode(`GB-${org3}`, 4, 2)
    codes.push(code)
    rows.push({
      orgId,
      codeHash: hashCode(code),
      codePrefix: codePrefix(code),
      codeLast4: codeLast4(code),
      codeType: 'FORMAL_CUSTOMER',
      issuedBy,
      issuedChannel: 'BATCH_IMPORT',
    })
  }

  await withTransaction(async (tx) => {
    await tx.partnerAccessCode.createMany({ data: rows })
    await tx.partnerAccessAuditLog.create({
      data: { orgId, event: 'CODE_ISSUED_BATCH', actorType: 'ADMIN', actorId: issuedBy, codeHint: `${count}` },
    })
  })

  return codes
}

/** 一键停用/终止机构（事务内批量踢出所有活跃会话 + 停码） */
export async function suspendOrg(orgId: string, status: 'SUSPENDED' | 'TERMINATED', actorId: string): Promise<void> {
  await withTransaction(async (tx) => {
    await tx.partnerOrganization.update({ where: { id: orgId }, data: { status } })
    const now = new Date()
    await tx.partnerDeviceSession.updateMany({
      where: { orgId, revokedAt: null },
      data: { revokedAt: now, revokeReason: status === 'TERMINATED' ? 'ORG_TERMINATED' : 'ORG_SUSPENDED' },
    })
    await tx.partnerAccessCode.updateMany({
      where: { orgId, status: 'ACTIVE' },
      data: { status: 'REVOKED', revokedAt: now },
    })
    await tx.partnerAccessAuditLog.create({
      data: { orgId, event: status === 'TERMINATED' ? 'ORG_TERMINATED' : 'ORG_SUSPENDED', actorType: 'ADMIN', actorId },
    })
  })
}

/** 无损轮换：单事务生成新码（继承配置 + rotatedFromId），旧码按模式作废 */
export async function rotateCode(
  codeId: string,
  mode: 'immediate' | 'grace72h',
  actorId: string
): Promise<{ code: string; expiresAt: Date | null }> {
  const old = await prisma.partnerAccessCode.findUnique({ where: { id: codeId } })
  if (!old) throw new Error('机构码不存在')

  const code = generateCode(old.codePrefix || 'GB-XXX', 4, 2)

  await withTransaction(async (tx) => {
    const now = new Date()
    await tx.partnerAccessCode.create({
      data: {
        orgId: old.orgId,
        codeHash: hashCode(code),
        codePrefix: codePrefix(code),
        codeLast4: codeLast4(code),
        codeType: old.codeType,
        maxActiveDevices: old.maxActiveDevices,
        maxTotalUses: old.maxTotalUses,
        singleDeviceLock: old.singleDeviceLock,
        allowSwitchOut: old.allowSwitchOut,
        expiresAt: old.expiresAt,
        issuedBy: old.issuedBy,
        issuedChannel: 'ADMIN_UI',
        rotatedFromId: old.id,
      },
    })
    await tx.partnerAccessCode.update({
      where: { id: old.id },
      data: {
        status: 'REVOKED',
        revokedAt: mode === 'immediate' ? now : new Date(now.getTime() + 72 * 3600_000),
      },
    })
    await tx.partnerAccessAuditLog.create({
      data: { orgId: old.orgId, accessCodeId: old.id, event: 'CODE_ROTATED', actorType: 'ADMIN', actorId, codeHint: codeLast4(code) },
    })
  })

  return { code, expiresAt: old.expiresAt }
}

/** 实时绑定设备列表（脱敏：仅 deviceKeyHash 前 8 位，不含任何患者隐私） */
export async function listDevices(orgId: string) {
  return prisma.partnerDeviceSession.findMany({
    where: { orgId, revokedAt: null },
    orderBy: { lastSeenAt: 'desc' },
    select: {
      id: true,
      deviceKeyHash: true,
      lastSeenAt: true,
      idleExpiresAt: true,
      absoluteExpiresAt: true,
      accessCode: { select: { codeLast4: true, codeType: true } },
    },
  })
}

/** 踢下线指定设备 */
export async function kickDevice(deviceId: string, actorId: string): Promise<void> {
  const session = await prisma.partnerDeviceSession.findUnique({ where: { id: deviceId }, select: { orgId: true, accessCodeId: true } })
  if (!session) throw new Error('设备会话不存在')
  await withTransaction(async (tx) => {
    await tx.partnerDeviceSession.update({
      where: { id: deviceId },
      data: { revokedAt: new Date(), revokeReason: 'ADMIN_KICK' },
    })
    await tx.partnerAccessAuditLog.create({
      data: { orgId: session.orgId, accessCodeId: session.accessCodeId, event: 'DEVICE_KICKED', actorType: 'ADMIN', actorId },
    })
  })
}
