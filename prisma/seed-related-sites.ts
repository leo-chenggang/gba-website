import prisma from '../src/lib/prisma'

// 相关网站链接初始数据（GBALS 项目矩阵，幂等 seed：findFirst + create）
const sites = [
  {
    name: '立康臻選品',
    nameEn: 'LCONE Selection',
    domain: 'lcone.hk',
    url: 'https://www.lcone.hk',
    description: '港壹醫 B 端選品網 — 香港註冊處方藥與保健品目錄配對、跨境選品。',
    sortOrder: 1,
  },
  {
    name: '大灣區生命科技 · 國際站',
    nameEn: 'GBA Life Science International',
    domain: 'gbalifescience.com',
    url: 'https://gbalifescience.com',
    description: '跨境醫療創新領航者 — 面向國際的企業與平台介紹。',
    sortOrder: 2,
  },
]

async function main() {
  for (const s of sites) {
    const existing = await prisma.relatedSite.findFirst({ where: { domain: s.domain } })
    if (!existing) {
      await prisma.relatedSite.create({ data: s })
      console.log(`  ✅ 已创建相关网站：${s.name} (${s.domain})`)
    } else {
      console.log(`  ⏭️  已存在，跳过：${s.name} (${s.domain})`)
    }
  }
  console.log('相关网站 seed 完成')
}

main()
  .catch((e) => { console.error(e); process.exit(1) })
  .finally(async () => { await prisma.$disconnect() })
