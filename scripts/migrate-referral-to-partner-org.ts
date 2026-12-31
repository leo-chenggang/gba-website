/**
 * 迁移脚本：ReferralPartner（第一期机构代码字典，明文 code）
 *         → PartnerOrganization（机构组织 + 白标字段）+ PartnerAccessCode（机构码哈希）
 *
 * 目的：打通「后台机构代码管理」与「机构码准入弹窗」两套数据模型，
 *       确立 PartnerOrganization + PartnerAccessCode 为单一数据源。
 *
 * 幂等：按 slug 查重，已存在的机构 update 补白标字段，机构码按 codeHash 查重。
 * 注意：codeHash 用 process.env.PARTNER_CODE_PEPPER 计算，必须在
 *       目标环境（本地/生产）用对应 .env 运行，否则哈希对不上。
 */
import prisma from '../src/lib/prisma'
import { normalizeCode, hashCode } from '../src/lib/gate/code'

function slugify(id: number, code: string | null): string {
  if (code && code.trim()) {
    return code.trim().toLowerCase().replace(/[^a-z0-9]/g, '')
  }
  return `org-${id}`
}

function safeHex(v: string | null | undefined): string {
  return /^#[0-9A-Fa-f]{6}$/.test(v || '') ? (v as string) : '#0A2647'
}

async function main() {
  const partners = await prisma.referralPartner.findMany({
    orderBy: { id: 'asc' },
  })
  console.log(`发现 ${partners.length} 条 ReferralPartner`)

  let orgCreated = 0
  let orgUpdated = 0
  let codeCreated = 0

  for (const rp of partners) {
    const slug = slugify(rp.id, rp.code)
    const whitelabel = {
      brandName: rp.brandName ?? '',
      primaryColor: safeHex(rp.primaryColor),
      accentColor: safeHex(rp.accentColor),
      allowedSkuIds: rp.allowedSkuIds ?? null,
      welcomeMessage: rp.welcomeMessage ?? null,
      supportPhone: rp.supportPhone ?? null,
    }

    let org = await prisma.partnerOrganization.findUnique({ where: { slug } })
    if (org) {
      // 已存在：补白标字段（幂等 update）
      await prisma.partnerOrganization.update({
        where: { id: org.id },
        data: {
          displayName: rp.name,
          shortName: rp.brandName || rp.name,
          logoUrl: rp.logoUrl ?? null,
          status: rp.isActive ? 'ACTIVE' : 'SUSPENDED',
          coBrandEnabled: true,
          ...whitelabel,
        },
      })
      orgUpdated++
      console.log(`↻  更新机构: ${rp.name} (slug=${slug})，补白标字段`)
    } else {
      // 新建机构组织
      org = await prisma.partnerOrganization.create({
        data: {
          slug,
          displayName: rp.name,
          shortName: rp.brandName || rp.name,
          logoUrl: rp.logoUrl ?? null,
          status: rp.isActive ? 'ACTIVE' : 'SUSPENDED',
          tier: 'STANDARD',
          coBrandEnabled: true,
          coBrandRoleText: '合作机构',
          ...whitelabel,
        },
      })
      orgCreated++
      console.log(`✅ 创建机构: ${rp.name} → org.id=${org.id} (slug=${slug})`)
    }

    // 机构码（仅 code 非空；哈希零明文；codeHash 查重幂等）
    if (rp.code && rp.code.trim()) {
      const normalized = normalizeCode(rp.code)
      const codeHash = hashCode(normalized)
      const existingCode = await prisma.partnerAccessCode.findUnique({ where: { codeHash } })
      if (!existingCode) {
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
        console.log(`   ⏭  机构码已存在: ${rp.code}（codeHash 查重跳过）`)
      }
    } else {
      console.log(`   ⚠️  ${rp.name} 无机构码，仅建机构组织（待后台发码）`)
    }
  }

  console.log(`\n迁移完成：机构新建 ${orgCreated}，机构更新 ${orgUpdated}，机构码新建 ${codeCreated}`)
}

main()
  .catch((e) => {
    console.error('迁移失败:', e)
    process.exit(1)
  })
  .finally(async () => {
    await prisma.$disconnect()
  })
