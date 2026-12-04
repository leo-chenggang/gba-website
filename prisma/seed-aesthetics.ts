import prisma from '../src/lib/prisma'

// KEE 醫美中心（女性向醫美 + 全科守護）種子數據
// 來源：KEE_poster_v24_web_1_.pdf（香港上環信德中心西座 28 樓）
// 幂等：以唯一鍵（key / name+category / name+madeIn）upsert，重複 seed 不累積

const services = [
  { key: 'medical-aesthetics', title: '醫學美容', titleEn: 'Medical Aesthetics', icon: 'Sparkles', description: '結合專業評估與高端注射及儀器療程，量身訂製自然美學方案。', sortOrder: 1 },
  { key: 'professional-beauty', title: '專業美容', titleEn: 'Professional Beauty', icon: 'Flower2', description: '專注肌膚調理與深層修護，配合美容空間提供細胞護理體驗。', sortOrder: 2 },
  { key: 'in-person-clinic', title: '線下診症', titleEn: 'In-person Clinic', icon: 'Stethoscope', description: '涵蓋普通科及不同專科門診，提供面對面問診與健康管理。', sortOrder: 3 },
  { key: 'vaccination', title: '疫苗注射', titleEn: 'Vaccination', icon: 'Syringe', description: '提供多項預防性疫苗接種服務，守護個人與家庭健康。', sortOrder: 4 },
]

const products = [
  { name: 'HarmonyCa', nickname: '美神針', tagline: '即時支持 × 膠原增生', description: '雙重成分兼顧即時支持與膠原增生，塑造立體輪廓與緊緻膚質。', madeIn: '高端注射', sortOrder: 1 },
  { name: 'Juvélook', nickname: '素顏針', tagline: '膠原再生 × 自然透亮', description: '溫和刺激膠原蛋白再生，改善毛孔、細紋與膚質光澤。', madeIn: '高端注射', sortOrder: 2 },
  { name: 'Radiesse', nickname: '再生針', tagline: '鈣微球 × 膠原重塑', description: '鈣微球支持與膠原重塑並重，適合輪廓塑形與部位緊緻。', madeIn: '高端注射', sortOrder: 3 },
  { name: 'Xeomin', nickname: '天使肉毒', tagline: '純淨配方 × 撫平紋路', description: '純淨配方精準放鬆動態紋，自然撫平表情紋路。', madeIn: '高端注射', sortOrder: 4 },
]

const supplements = [
  { name: 'Activitar 美白凝凍加強版', nameEn: 'Activitar Whitening Jelly Plus', madeIn: '台灣製造', description: '加強版凝凍配方，主打提亮均勻膚色與水潤透亮感。', sortOrder: 1 },
  { name: 'Activitar 嫣妍寶', nameEn: 'Activitar Feminine Care', madeIn: '台灣製造', description: '針對女性日常保養與氣色調理的人氣保健選擇。', sortOrder: 2 },
  { name: 'iSDG 膠原蛋白片', nameEn: 'iSDG Collagen Tablet', madeIn: '日本製造', description: '日本製造膠原補充配方，方便日常攝取，維持肌膚水潤彈性。', sortOrder: 3 },
  { name: 'iSDG 雪白粒', nameEn: 'iSDG Whitening Tablet', madeIn: '日本製造', description: '日本製造美肌配方，主打內在調理與透亮光澤感，配合日常防曬保養更佳。', sortOrder: 4 },
]

async function main() {
  // ── 醫美服務 ──
  for (const s of services) {
    await prisma.aestheticService.upsert({
      where: { key: s.key },
      update: { title: s.title, titleEn: s.titleEn, icon: s.icon, description: s.description, sortOrder: s.sortOrder, isActive: true },
      create: s,
    })
    console.log(`  ✅ 服務：${s.title}`)
  }

  // ── 醫美產品（name + category 複合唯一，用 findFirst + create 幂等）──
  for (const p of products) {
    const exist = await prisma.aestheticProduct.findFirst({ where: { name: p.name, category: 'injectable' } })
    if (exist) {
      await prisma.aestheticProduct.update({ where: { id: exist.id }, data: p })
    } else {
      await prisma.aestheticProduct.create({ data: { ...p, category: 'injectable' } })
    }
    console.log(`  ✅ 醫美產品：${p.name}（${p.nickname}）`)
  }

  // ── 保健品（name 幂等）──
  for (const sp of supplements) {
    const exist = await prisma.wellnessSupplement.findFirst({ where: { name: sp.name } })
    if (exist) {
      await prisma.wellnessSupplement.update({ where: { id: exist.id }, data: sp })
    } else {
      await prisma.wellnessSupplement.create({ data: sp })
    }
    console.log(`  ✅ 保健品：${sp.name}（${sp.madeIn}）`)
  }

  console.log('KEE 醫美中心種子數據完成')
}

main()
  .catch((e) => { console.error(e); process.exit(1) })
  .finally(async () => { await prisma.$disconnect() })
