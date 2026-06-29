const { PrismaClient } = require('@prisma/client')
const { PrismaBetterSqlite3 } = require('@prisma/adapter-better-sqlite3')

const adapter = new PrismaBetterSqlite3({
  url: process.env.DATABASE_URL || 'file:./dev.db',
})

const prisma = new PrismaClient({ adapter })

const seedData = [
  // === 降压药 ===
  { genericName:'苯磺酸氨氯地平', genericNameEn:'Amlodipine Besylate', cnBrandName:'络活喜', cnPrice:'¥28/5mg×7片', hkBrandName:'Norvasc 健壓樂', hkPrice:'HK$255 (30片)', category:'降压药', sortOrder:1 },
  { genericName:'硝苯地平控释片', genericNameEn:'Nifedipine GITS', cnBrandName:'拜新同', cnPrice:'¥48/30mg×14片', hkBrandName:'Adalat Oros 拜新同', hkPrice:null, category:'降压药', sortOrder:2 },
  { genericName:'美托洛尔', genericNameEn:'Metoprolol', cnBrandName:'倍他乐克', cnPrice:'¥14.1/47.5mg×7片\n¥27.3/95mg×7片', hkBrandName:'Betaloc 舒壓寧', hkPrice:null, category:'降压药', sortOrder:3 },
  { genericName:'氯沙坦钾', genericNameEn:'Losartan Potassium', cnBrandName:'科素亚', cnPrice:'¥42/50mg×7片', hkBrandName:'Cozaar 科素亞', hkPrice:null, category:'降压药', sortOrder:4 },
  { genericName:'缬沙坦', genericNameEn:'Valsartan', cnBrandName:'代文', cnPrice:'¥26/80mg×7粒', hkBrandName:'Diovan 荻奧蔓', hkPrice:null, category:'降压药', sortOrder:5 },
  { genericName:'奥美沙坦酯', genericNameEn:'Olmesartan Medoxomil', cnBrandName:'傲坦', cnPrice:'¥38/20mg×7片', hkBrandName:'Azoren 安壓健', hkPrice:null, category:'降压药', sortOrder:6 },

  // === 降脂药 ===
  { genericName:'阿托伐他汀', genericNameEn:'Atorvastatin', cnBrandName:'立普妥', cnPrice:'¥44/20mg×7片', hkBrandName:'Lipitor 膽固清', hkPrice:'HK$355', category:'降脂药', sortOrder:1 },
  { genericName:'瑞舒伐他汀', genericNameEn:'Rosuvastatin', cnBrandName:'可定', cnPrice:'¥45/10mg×7片\n¥27/5mg×7片', hkBrandName:'Crestor 冠脂妥', hkPrice:'HK$300 (5mg)\nHK$350 (10mg)\nHK$575 (20mg)', category:'降脂药', sortOrder:2 },
  { genericName:'辛伐他汀', genericNameEn:'Simvastatin', cnBrandName:'舒降之', cnPrice:'¥24/20mg×7片\n¥28/40mg×5片', hkBrandName:'Zocor 舒降之', hkPrice:null, category:'降脂药', sortOrder:3 },
  { genericName:'非诺贝特', genericNameEn:'Fenofibrate', cnBrandName:'力平之', cnPrice:'¥41/0.2g×10粒\n¥44/160mg×10片', hkBrandName:'Lipanthyl 力平脂', hkPrice:'HK$450 (145mg, 30 tabs)', category:'降脂药', sortOrder:4 },

  // === 降糖药 ===
  { genericName:'二甲双胍', genericNameEn:'Metformin', cnBrandName:'格华止', cnPrice:'¥28/0.5g×20片', hkBrandName:'Glucophage XR 顧糖維', hkPrice:'HK$198 (500mg, 60粒)\nHK$308 (1000mg, 60粒)', category:'降糖药', sortOrder:1 },
  { genericName:'阿卡波糖', genericNameEn:'Acarbose', cnBrandName:'拜唐苹', cnPrice:'¥15/0.1g×30片\n¥9.9/50mg×30片', hkBrandName:'Glucobay 拜糖平', hkPrice:null, category:'降糖药', sortOrder:2 },
  { genericName:'利格列汀', genericNameEn:'Linagliptin', cnBrandName:'欧唐宁', cnPrice:'¥48/5mg×7片', hkBrandName:'Trajenta 糖安達', hkPrice:null, category:'降糖药', sortOrder:3 },
  { genericName:'达格列净', genericNameEn:'Dapagliflozin', cnBrandName:'安达唐', cnPrice:'¥42/10mg×14片', hkBrandName:'Forxiga 糖適雅', hkPrice:'HK$520 (10mg, 28粒)', category:'降糖药', sortOrder:4 },
  { genericName:'司美格鲁肽', genericNameEn:'Semaglutide', cnBrandName:'诺和泰', cnPrice:'¥344/1.5ml:2mg\n¥589/3ml:4mg', hkBrandName:'Wegovy 維秀美 / Ozempic', hkPrice:'HK$2888 (0.25mg)\nHK$2988 (0.5mg)\nHK$3099 (1mg)\nHK$4388 (1.7mg)\nHK$4788 (2.4mg)', category:'降糖药', sortOrder:5 },

  // === 呼吸系统 ===
  { genericName:'布地奈德福莫特罗', genericNameEn:'Budesonide/Formoterol', cnBrandName:'信必可都保', cnPrice:'¥150/80μg:4.5μg×60吸\n¥160/160μg:4.5μg×60吸\n¥260/320μg:9μg×60吸', hkBrandName:'Symbicort 信必可', hkPrice:'HK$388 (160/4.5mcg)', category:'呼吸系统', sortOrder:1 },
  { genericName:'沙美特罗氟替卡松', genericNameEn:'Salmeterol/Fluticasone', cnBrandName:'舒利迭', cnPrice:'¥195/50μg:250μg×60泡\n¥159/50μg:0.5mg×28泡\n¥155/50μg:100μg×60泡', hkBrandName:'Seretide 舒悅泰', hkPrice:null, category:'呼吸系统', sortOrder:2 },
]

async function main() {
  console.log('🌱 开始种子数据导入...')
  await prisma.drugComparison.deleteMany()
  console.log('  已清空现有数据')
  for (const item of seedData) {
    await prisma.drugComparison.create({ data: item })
  }
  console.log(`✅ 成功导入 ${seedData.length} 条药品对照记录`)
  console.log(`  降压药: ${seedData.filter(i=>i.category==='降压药').length}`)
  console.log(`  降脂药: ${seedData.filter(i=>i.category==='降脂药').length}`)
  console.log(`  降糖药: ${seedData.filter(i=>i.category==='降糖药').length}`)
  console.log(`  呼吸系统: ${seedData.filter(i=>i.category==='呼吸系统').length}`)
}

main()
  .catch(e => { console.error('❌', e); process.exit(1) })
  .finally(() => prisma.$disconnect())
