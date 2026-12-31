/**
 * 迁移脚本：ReferralPartner（第一期机构代码字典，明文 code）
 *         → PartnerOrganization（机构组织）+ PartnerAccessCode（机构码哈希）
 *
 * 目的：打通「后台机构代码管理」与「机构码准入弹窗」两套数据模型。
 * 机构码准入弹窗（InstitutionGateModal / verifyInstitutionCode）验证走
 * PartnerAccessCode.codeHash（HMAC-SHA256(pepper)），触发判定走
 * PartnerOrganization.status === ACTIVE。
 *
 * 幂等：按 slug 查重，已迁移的机构跳过；可重复运行。
 * 注意：codeHash 用 process.env.PARTNER_CODE_PEPPER 计算，必须在
 *       目标环境（本地/生产）用对应 .env 运行，否则哈希对不上。
 */
import prisma from '../src/lib/prisma'
import { normalizeCode, hashCode } from '../src/lib/gate/code'

function slugify(id: number, code: string | null): string {
  if (code && code.trim()) {
    // URL 安全：小写，去掉非字母数字
    return code.trim().toLowerCase().replace(/[^a-z0-9]/g, '')
  }
  return `org-${id}`
}

async function main() {
  const partners = await prisma.referralPartner.findMany({
    orderBy: { id: 'asc' },
  })
  console.log(`发现 ${partners.length} 条 ReferralPartner`)

  let orgCreated = 0
  let codeCreated = 0
  let skipped = 0

  for (const rp of partners) {
    const slug = slugify(rp.id, rp.code)
    const existing = await prisma.partnerOrganization.findUnique({ where: { slug } })
    if (existing) {
      console.log(`⏭  跳过（已迁移）: ${rp.name} (slug=${slug})`)
      skipped++
      continue
    }

    // 1) 创建 PartnerOrganization（ACTIVE 触发机构码准入弹窗）
    const org = await prisma.partnerOrganization.create({
      data: {
        slug,
        displayName: rp.name,
        shortName: rp.brandName || rp.name,
        logoUrl: rp.logoUrl ?? null,
        status: rp.isActive ? 'ACTIVE' : 'SUSPENDED',
        tier: 'STANDARD',
        coBrandEnabled: true,
        coBrandRoleText: '合作机构',
      },
    })
    orgCreated++
    console.log(`✅ 创建机构: ${rp.name} → org.id=${org.id} (slug=${slug})`)

    // 2) 创建 PartnerAccessCode（仅 code 非空；哈希零明文）
    if (rp.code && rp.code.trim()) {
      const normalized = normalizeCode(rp.code)
      const codeHash = hashCode(normalized)
      await prisma.partnerAccessCode.create({
        data: {
          orgId: org.id,
          codeHash,
          codePrefix: normalized.slice(0, 2),
          codeLast4: normalized.slice(-4),
          codeType: 'FORMAL_CUSTOMER',
          label: rp.name,
          maxActiveDevices: 2,
          allowSwitchOut: true,
          status: 'ACTIVE',
          issuedBy: 'migrate-referral-to-partner-org',
          issuedChannel: 'MIGRATION',
        },
      })
      codeCreated++
      console.log(`   🔑 创建机构码: ${rp.code} → codeHash=${codeHash.slice(0, 16)}… (prefix=${normalized.slice(0, 2)}, last4=${normalized.slice(-4)})`)
    } else {
      console.log(`   ⚠️  ${rp.name} 无机构码，仅建机构组织（待后台发码）`)
    }
  }

  console.log(`\n迁移完成：机构 +${orgCreated}，机构码 +${codeCreated}，跳过 ${skipped}`)
}

main()
  .catch((e) => {
    console.error('迁移失败:', e)
    process.exit(1)
  })
  .finally(async () => {
    await prisma.$disconnect()
  })
