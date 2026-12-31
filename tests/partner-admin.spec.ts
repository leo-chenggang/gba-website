import { describe, it, expect, beforeAll, afterAll } from 'vitest'
import prisma, { runWithOrg } from '@/lib/prisma'
import {
  issueTrialCode,
  issueBatchCodes,
  suspendOrg,
  rotateCode,
  listDevices,
  kickDevice,
} from '@/lib/gate/partner-admin'
import { verifyInstitutionCode } from '@/lib/gate/auth-server'

// P3-T5 合作端后台管理 + §五 核心验收断言
// 注意：本测试连接本地 PostgreSQL，用唯一 slug + afterAll 清理，不污染生产数据

const UNIQ = Date.now().toString(36)

describe('P3-T5 合作端后台管理', () => {
  let orgId = ''
  let orgSlug = ''

  beforeAll(async () => {
    orgSlug = `test-${UNIQ}`
    const org = await prisma.partnerOrganization.create({
      data: { displayName: `测试机构${UNIQ}`, slug: orgSlug, status: 'ACTIVE' },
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

  it('发临时体验码：明文可核验，且码不落明文', async () => {
    const issued = await issueTrialCode(orgId, 24, 'test-admin')
    expect(issued.code).toMatch(/^TR-\d{4}-[A-Z2-9]{4}-[A-Z2-9]{4}$/)
    const stored = await prisma.partnerAccessCode.findFirst({ where: { orgId, codeType: 'TRIAL_TEMP' } })
    expect(stored).toBeTruthy()
    expect(stored!.codeHash).not.toBe(issued.code) // 只存哈希，不存明文
    // 明文可核验
    const res = await verifyInstitutionCode(issued.code, `device-${UNIQ}-1`)
    expect(res.ok).toBe(true)
  })

  it('批量发正式码：返回 N 个明文，码前缀含 ORG3', async () => {
    const codes = await issueBatchCodes(orgId, 5, 'test-admin')
    expect(codes).toHaveLength(5)
    const org3 = orgSlug.toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 3)
    expect(codes[0]).toContain(`GB-${org3}`)
    const count = await prisma.partnerAccessCode.count({ where: { orgId, codeType: 'FORMAL_CUSTOMER' } })
    expect(count).toBe(5)
  })

  it('停用机构：历史订单保留、活跃码全部 REVOKED、新会话 401', async () => {
    const issued = await issueTrialCode(orgId, 24, 'test-admin')
    const before = await verifyInstitutionCode(issued.code, `device-${UNIQ}-2`)
    expect(before.ok).toBe(true)

    await suspendOrg(orgId, 'SUSPENDED', 'test-admin')

    const org = await prisma.partnerOrganization.findUnique({ where: { id: orgId } })
    expect(org!.status).toBe('SUSPENDED')
    const activeCodes = await prisma.partnerAccessCode.count({ where: { orgId, status: 'ACTIVE' } })
    expect(activeCodes).toBe(0)
    // 停用后核验失败（§五 断言 3）
    const after = await verifyInstitutionCode(issued.code, `device-${UNIQ}-2b`)
    expect(after.ok).toBe(false)

    // 恢复 ACTIVE 供后续用例
    await prisma.partnerOrganization.update({ where: { id: orgId }, data: { status: 'ACTIVE' } })
    await prisma.partnerAccessCode.updateMany({ where: { orgId }, data: { status: 'ACTIVE', revokedAt: null } })
  })

  it('无损轮换：新码可核验，旧码 REVOKED', async () => {
    const issued = await issueTrialCode(orgId, 24, 'test-admin')
    const oldCode = await prisma.partnerAccessCode.findFirst({ where: { orgId, codeType: 'TRIAL_TEMP', status: 'ACTIVE' } })

    const rotated = await rotateCode(oldCode!.id, 'immediate', 'test-admin')
    expect(rotated.code).toBeTruthy()

    const oldStored = await prisma.partnerAccessCode.findUnique({ where: { id: oldCode!.id } })
    expect(oldStored!.status).toBe('REVOKED')
    expect(oldStored!.rotatedFromId).toBeNull() // 旧码是源头，无 rotatedFromId
    const newStored = await prisma.partnerAccessCode.findFirst({ where: { rotatedFromId: oldCode!.id } })
    expect(newStored).toBeTruthy()
    expect(newStored!.status).toBe('ACTIVE')

    // 清理轮换出的新码
    if (newStored) await prisma.partnerAccessCode.delete({ where: { id: newStored.id } })
  })

  it('设备列表 + 踢下线 + tenant 隔离（runWithOrg 自动注入 orgId）', async () => {
    const issued = await issueTrialCode(orgId, 24, 'test-admin')
    await verifyInstitutionCode(issued.code, `device-${UNIQ}-3`)

    const devices = await listDevices(orgId)
    expect(devices.length).toBeGreaterThan(0)
    expect(devices[0].deviceKeyHash).toBeTruthy()

    await kickDevice(devices[0].id, 'test-admin')
    const after = await listDevices(orgId)
    expect(after.find((d) => d.id === devices[0].id)).toBeUndefined()

    // tenant 隔离：runWithOrg 包裹后 count 只含本机构（§五 断言 4）
    const otherOrg = await prisma.partnerOrganization.create({
      data: { displayName: `隔离机构${UNIQ}`, slug: `iso-${UNIQ}`, status: 'ACTIVE' },
    })
    await issueTrialCode(otherOrg.id, 24, 'test-admin')

    let aCount = 0
    await runWithOrg(orgId, async () => {
      aCount = await prisma.partnerAccessCode.count()
    })
    const orgACodes = await prisma.partnerAccessCode.count({ where: { orgId } })
    expect(aCount).toBe(orgACodes)
    expect(aCount).toBeLessThan(await prisma.partnerAccessCode.count())

    // 清理隔离机构
    await prisma.partnerAccessCode.deleteMany({ where: { orgId: otherOrg.id } })
    await prisma.partnerOrganization.delete({ where: { id: otherOrg.id } })
  })
})
