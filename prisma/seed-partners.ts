import prisma from '../src/lib/prisma'

// 合作伙伴 seed（幂等：findFirst by name）
const partners = [
  { name: '華興藥行', category: 'pharmacy', sortOrder: 1 },
  { name: '信興互聯網醫院', category: 'medical', sortOrder: 2 },
  { name: '立康臻選品（港康商城）', category: 'ecommerce', sortOrder: 3 },
  { name: '香港醫務委員會註冊醫生團隊', category: 'medical', sortOrder: 4 },
  { name: '京東健康國際', category: 'logistics', sortOrder: 5 },
]

async function main() {
  for (const p of partners) {
    const existing = await prisma.partner.findFirst({ where: { name: p.name } })
    if (!existing) {
      await prisma.partner.create({ data: p })
      console.log(`  ✅ 合作伙伴：${p.name}`)
    } else {
      console.log(`  ⏭️  已存在：${p.name}`)
    }
  }

  // 修正测试数据（英文占位 title → 真实中文 title）
  const fixes: Record<string, string> = {
    'Lemon': '运营总监',
    'Jason': '医疗事务经理',
    'Chris': '互联网医院负责人',
  }
  for (const [name, title] of Object.entries(fixes)) {
    const m = await prisma.teamMember.findFirst({ where: { name } })
    if (m && m.title !== title) {
      await prisma.teamMember.update({ where: { id: m.id }, data: { title } })
      console.log(`  ✅ 修正医疗专家 ${name}：${m.title} → ${title}`)
    }
  }

  console.log('合作伙伴 seed 完成')
}

main()
  .catch((e) => { console.error(e); process.exit(1) })
  .finally(async () => { await prisma.$disconnect() })
