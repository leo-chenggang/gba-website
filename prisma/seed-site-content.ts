import prisma from '../src/lib/prisma.ts'
import { SITE_CONTENT_DEFAULTS } from '../src/lib/content/defaults.ts'

// P2_07 全站 CMS 幂等 seed
// 铁律：仅在 key 不存在时创建，绝不覆盖管理员已发布的线上修改

async function main() {
  let created = 0
  let skipped = 0

  for (const [key, def] of Object.entries(SITE_CONTENT_DEFAULTS)) {
    const existing = await prisma.siteContentBlock.findUnique({ where: { key } })
    if (existing) {
      skipped++
      continue
    }
    await prisma.siteContentBlock.create({
      data: {
        key,
        module: def.module,
        label: key,
        contentType: def.contentType,
        draftValue: def.value,
        publishedValue: def.value, // 初始即视为已发布（提供 defaults 同源兜底）
        version: 1,
        status: 'PUBLISHED',
        allowedPlaceholders: (def.allowedPlaceholders ?? []).join(','),
        requiredPlaceholders: (def.requiredPlaceholders ?? []).join(','),
        requiresSuperAdmin:
          def.module === 'ddi' || key.includes('disclaimer') || key.includes('compliance'),
      },
    })
    created++
  }

  console.log(`[seed-site-content] 完成：新建 ${created}，跳过已存在 ${skipped}`)
}

main()
  .then(async () => {
    const total = await prisma.siteContentBlock.count()
    console.log(`[验收] SiteContentBlock 总数 = ${total}`)
    await prisma.$disconnect()
  })
  .catch(async (e) => {
    console.error('[seed-site-content] 失败：', e)
    await prisma.$disconnect()
    process.exit(1)
  })
