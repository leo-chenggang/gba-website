import prisma from '../src/lib/prisma'

// 内地↔香港慢性病药品对照 seed（幂等：findFirst by genericName + hkRegNo）
// 数据源：xmm-012 处方药配对目录（香港注册编号/活性成分/剂量/适应症）+ 内地商品名映射
const comparisons = [
  // ── 降压药 ──
  { genericName: '氨氯地平', genericNameEn: 'Amlodipine', cnBrandName: '络活喜', cnPrice: '约 ¥35/7片(5mg)', hkBrandName: '健壓樂 Norvasc', hkPrice: '约 HK$255/30片', hkRegNo: 'HK-33731', activeIngredient: 'amlodipine (as besilate)', dosage: '5mg', indication: '高血压；慢性稳定型心绞痛', category: '降压药', sortOrder: 1 },
  { genericName: '氨氯地平/缬沙坦', genericNameEn: 'Amlodipine/Valsartan', cnBrandName: '倍博特', cnPrice: '约 ¥45/7片(5/80mg)', hkBrandName: '益可服 Exforge', hkPrice: '约 HK$280/28片', hkRegNo: 'HK-56185', activeIngredient: 'amlodipine (as besilate) / valsartan', dosage: '5mg/160mg', indication: '原发性高血压', category: '降压药', sortOrder: 2 },
  // ── 心血管药 ──
  { genericName: '氯吡格雷', genericNameEn: 'Clopidogrel', cnBrandName: '波立维', cnPrice: '约 ¥40/7片(75mg)', hkBrandName: '柏域斯 Plavix', hkPrice: '约 HK$220/28片', hkRegNo: 'HK-43787', activeIngredient: 'clopidogrel (as bisulfate)', dosage: '75mg', indication: '预防动脉粥样硬化血栓事件（冠心病、中风、外周动脉疾病）', category: '心血管药', sortOrder: 3 },
  { genericName: '利伐沙班', genericNameEn: 'Rivaroxaban', cnBrandName: '拜瑞妥', cnPrice: '约 ¥280/5片(20mg)', hkBrandName: 'Rivacryst', hkPrice: '约 HK$350/28片', hkRegNo: 'HK-68378', activeIngredient: 'rivaroxaban', dosage: '20mg', indication: '非瓣膜性房颤中风及全身性栓塞预防；静脉血栓栓塞症治疗及复发预防', category: '心血管药', sortOrder: 4 },
  // ── 降糖药 ──
  { genericName: '二甲双胍', genericNameEn: 'Metformin', cnBrandName: '格华止', cnPrice: '约 ¥28/20片(500mg)', hkBrandName: '顧糖維長效 Glucophage XR', hkPrice: '约 HK$90/60片', hkRegNo: 'HK-68753', activeIngredient: 'metformin hydrochloride', dosage: '500mg（缓释）', indication: '2型糖尿病（配合饮食及运动）', category: '降糖药', sortOrder: 5 },
  // ── 降尿酸/抗炎 ──
  { genericName: '依托考昔', genericNameEn: 'Etoricoxib', cnBrandName: '安康信', cnPrice: '约 ¥45/5片(60mg)', hkBrandName: '安康信 Arcoxia', hkPrice: '约 HK$200/30片', hkRegNo: 'HK-51227', activeIngredient: 'etoricoxib', dosage: '60mg', indication: '骨关节炎；类风湿关节炎；痛风性关节炎', category: '降尿酸/抗炎', sortOrder: 6 },
  { genericName: '塞来昔布', genericNameEn: 'Celecoxib', cnBrandName: '西乐葆', cnPrice: '约 ¥38/6粒(200mg)', hkBrandName: '西樂葆 Celebrex', hkPrice: '约 HK$230/30粒', hkRegNo: 'HK-44731', activeIngredient: 'celecoxib', dosage: '200mg', indication: '骨关节炎；类风湿关节炎；强直性脊柱炎', category: '降尿酸/抗炎', sortOrder: 7 },
  // ── 骨松药 ──
  { genericName: '阿仑膦酸钠', genericNameEn: 'Alendronate', cnBrandName: '福善美', cnPrice: '约 ¥60/4片(70mg)', hkBrandName: '福善美 Fosamax', hkPrice: '约 HK$180/4片', hkRegNo: 'HK-49103', activeIngredient: 'alendronic acid (as alendronate sodium)', dosage: '70mg', indication: '绝经后妇女骨质疏松症；男性骨质疏松', category: '骨松药', sortOrder: 8 },
  { genericName: '阿仑膦酸钠/胆钙化醇', genericNameEn: 'Alendronate/Colecalciferol', cnBrandName: '福美加', cnPrice: '约 ¥68/4片(70mg/5600IU)', hkBrandName: '福善美加 Fosamax Plus', hkPrice: '约 HK$200/4片', hkRegNo: 'HK-56397', activeIngredient: 'alendronic acid / colecalciferol', dosage: '70mg/5600IU', indication: '绝经后妇女骨质疏松症；男性骨质疏松', category: '骨松药', sortOrder: 9 },
  // ── 女性健康 ──
  { genericName: '结合雌激素', genericNameEn: 'Conjugated Estrogens', cnBrandName: '倍美力', cnPrice: '约 ¥70/28片(0.625mg)', hkBrandName: '倍美力 Premarin', hkPrice: '约 HK$250/28片', hkRegNo: 'HK-29755', activeIngredient: 'conjugated estrogens', dosage: '0.625mg', indication: '更年期症状；外阴阴道萎缩；骨质疏松预防', category: '女性健康', sortOrder: 10 },
  { genericName: '黄体酮', genericNameEn: 'Progesterone', cnBrandName: '益玛欣', cnPrice: '约 ¥35/30粒(100mg)', hkBrandName: '優潔通 Utrogestan', hkPrice: '约 HK$180/30粒', hkRegNo: 'HK-34020', activeIngredient: 'progesterone', dosage: '100mg', indication: '黄体酮补充（与雌激素合用保护子宫内膜；生育支持）', category: '女性健康', sortOrder: 11 },
  // ── 男性健康 ──
  { genericName: '西地那非', genericNameEn: 'Sildenafil', cnBrandName: '万艾可', cnPrice: '约 ¥90/1片(50mg)', hkBrandName: '威而鋼 Viagra', hkPrice: '约 HK$280/4片', hkRegNo: 'HK-45576', activeIngredient: 'sildenafil (as citrate)', dosage: '50mg', indication: '勃起功能障碍（ED）', category: '男性健康', sortOrder: 12 },
  { genericName: '非那雄胺', genericNameEn: 'Finasteride', cnBrandName: '保列治', cnPrice: '约 ¥50/10片(5mg)', hkBrandName: '保列治 Proscar', hkPrice: '约 HK$260/30片', hkRegNo: 'HK-36604', activeIngredient: 'finasteride', dosage: '5mg', indication: '良性前列腺增生（BPH）', category: '男性健康', sortOrder: 13 },
  // ── 呼吸系统 ──
  { genericName: '布地奈德/福莫特罗', genericNameEn: 'Budesonide/Formoterol', cnBrandName: '信必可都保', cnPrice: '约 ¥200/1支(120吸)', hkBrandName: '信必可 Symbicort', hkPrice: '约 HK$350/支', hkRegNo: 'HK-49176', activeIngredient: 'budesonide / formoterol fumarate', dosage: '160/4.5mcg per dose', indication: '哮喘；慢性阻塞性肺病（COPD）', category: '呼吸系统', sortOrder: 14 },
  // ── 消化系统 ──
  { genericName: '埃索美拉唑', genericNameEn: 'Esomeprazole', cnBrandName: '耐信', cnPrice: '约 ¥68/7片(20mg)', hkBrandName: '耐信 Nexium', hkPrice: '约 HK$240/28片', hkRegNo: 'HK-48058', activeIngredient: 'esomeprazole (as magnesium)', dosage: '20mg', indication: '胃食管反流病；消化性溃疡', category: '消化系统', sortOrder: 15 },
  { genericName: '多潘立酮', genericNameEn: 'Domperidone', cnBrandName: '吗丁啉', cnPrice: '约 ¥15/30片(10mg)', hkBrandName: 'APO-Domperidone', hkPrice: '约 HK$60/30片', hkRegNo: 'HK-58627', activeIngredient: 'domperidone (as maleate)', dosage: '10mg', indication: '恶心、呕吐；胃排空延迟', category: '消化系统', sortOrder: 16 },
]

async function main() {
  for (const c of comparisons) {
    const existing = await prisma.drugComparison.findFirst({
      where: { hkRegNo: c.hkRegNo },
    })
    if (!existing) {
      await prisma.drugComparison.create({ data: c })
      console.log(`  ✅ ${c.category}｜${c.genericName}（${c.hkBrandName}）`)
    } else {
      console.log(`  ⏭️  已存在：${c.genericName}`)
    }
  }
  console.log('内地↔香港药品对照 seed 完成（16 品规）')
}

main()
  .catch((e) => { console.error(e); process.exit(1) })
  .finally(async () => { await prisma.$disconnect() })
