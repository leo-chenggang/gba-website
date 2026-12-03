import prisma from '../src/lib/prisma'

// 团队测试数据修正（一次性：英文占位 title → 真实中文 title）
// 注意：合作伙伴数据已在生产库存在（正广兴智慧医疗/企健网等 5 个真实合作方），
// 此脚本不再 seed 合作伙伴（避免编造数据污染生产库）。
const titleFixes: Record<string, string> = {
  'Lemon': '运营总监',
  'Jason': '医疗事务经理',
  'Chris': '互联网医院负责人',
}

async function main() {
  for (const [name, title] of Object.entries(titleFixes)) {
    const m = await prisma.teamMember.findFirst({ where: { name } })
    if (m && m.title !== title) {
      await prisma.teamMember.update({ where: { id: m.id }, data: { title } })
      console.log(`  ✅ 修正医疗专家 ${name}：${m.title} → ${title}`)
    }
  }
  console.log('团队测试数据修正完成')
}

main()
  .catch((e) => { console.error(e); process.exit(1) })
  .finally(async () => { await prisma.$disconnect() })
