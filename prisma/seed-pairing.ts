import prisma from '../src/lib/prisma'

// 处方药↔保健品配对目录 seed（幂等：findFirst by drugName + topic）
// 数据源：權益包多主題處方藥與保健品配對 xmm-012（Sheet1 慢病共治 8 品规 + Sheet2 人群分类 19 品规）
const pairings = [
  // ── Sheet 1：慢病共治专包 ──
  { topic: '高血壓', subTopic: '原發性高血壓/心絞痛', drugBrand: '健壓樂', drugName: 'NORVASC TAB 5MG', regNo: 'HK-33731', activeIngredient: 'amlodipine', genericName: '氨氯地平', dosage: '5mg', packaging: '30片/盒', risks: '水腫/頭痛/面紅/頭暈；肝功能障礙慎用', supplementSpeed: 'S02超心力膠囊＋S03元氣寶', supplementIsdg: 'I14磷蝦油/I17納豆生活/I05納豆激酶/I06輔酶Q10', retailPrice: 1048, costPrice: 367, sortOrder: 1 },
  { topic: '心臟', subTopic: '冠心病/抗血小板', drugBrand: '柏域斯', drugName: 'PLAVIX TAB 75MG', regNo: 'HK-43787', activeIngredient: 'clopidogrel', genericName: '氯吡格雷', dosage: '75mg', packaging: '28片/盒', risks: '出血風險；CYP2C19基因多態性', supplementSpeed: 'S04長青護心高鈣奶粉＋S05益生菌加強版', supplementIsdg: 'I14磷蝦油/I17納豆生活/I05納豆激酶/I06輔酶Q10', retailPrice: 1370, costPrice: 480, sortOrder: 2 },
  { topic: '血糖', subTopic: '2型糖尿病', drugBrand: '顧糖維長效', drugName: 'GLUCOPHAGE XR 500MG', regNo: 'HK-68753', activeIngredient: 'metformin hydrochloride', genericName: '二甲双胍', dosage: '500mg（緩釋）', packaging: '60片/盒', risks: '胃腸道不適；eGFR<30禁忌', supplementSpeed: 'S01血糖安', supplementIsdg: 'I13 Sweet習慣抗糖/I18甜蜜暴擊/I25白芸豆藤黃果/I10螺旋藻', retailPrice: 480, costPrice: 168, sortOrder: 3 },
  { topic: '痛風', subTopic: '痛風性關節炎', drugBrand: '安康信', drugName: 'ARCOXIA TAB 60MG', regNo: 'HK-51227', activeIngredient: 'etoricoxib', genericName: '依托考昔', dosage: '60mg', packaging: '30片/盒', risks: '心血管血栓/胃腸出血風險', supplementSpeed: 'S06關節寶加強版＋S05益生菌加強版', supplementIsdg: 'I19氨糖&軟骨素/I27姜黃/I34氨糖軟骨素鈣片', retailPrice: 1090, costPrice: 382, sortOrder: 4 },
  { topic: '三高', subTopic: '心血管風險管理', drugBrand: '—', drugName: 'RIVACRYST TABLETS 20MG', regNo: 'HK-68378', activeIngredient: 'rivaroxaban', genericName: '利伐沙班', dosage: '20mg', packaging: '28片/盒', risks: '出血風險；機械心瓣禁忌', supplementSpeed: 'S02超心力膠囊＋S01血糖安', supplementIsdg: 'I14磷蝦油/I17納豆生活/I05納豆激酶/I06輔酶Q10/I13 Sweet/I10螺旋藻', retailPrice: 1030, costPrice: 361, sortOrder: 5 },
  { topic: '女人病', subTopic: '更年期血管舒縮症狀', drugBrand: '倍美力', drugName: 'PREMARIN TAB 0.625MG', regNo: 'HK-29755', activeIngredient: 'conjugated estrogens', genericName: '结合雌激素', dosage: '0.625mg', packaging: '28片/盒', risks: '乳癌/子宮內膜癌/血栓病史禁忌', supplementSpeed: 'S08女士寶加強版＋S07睡得寶第二代', supplementIsdg: 'I08女性複合維生素/I12薏苡美白', retailPrice: 1060, costPrice: 371, sortOrder: 6 },
  { topic: '女人病', subTopic: 'HRT子宮內膜保護', drugBrand: '優潔通', drugName: 'UTROGESTAN CAP 100MG', regNo: 'HK-34020', activeIngredient: 'progesterone', genericName: '黄体酮', dosage: '100mg', packaging: '30粒/盒', risks: '肝功能障礙/血栓性疾病慎用', supplementSpeed: 'S08女士寶加強版＋S04長青護心高鈣奶粉', supplementIsdg: 'I08女性複合維生素/I33壯壯鈣', retailPrice: 1450, costPrice: 508, sortOrder: 7 },
  { topic: '女人病', subTopic: '停經後骨質疏鬆', drugBrand: '福善美', drugName: 'FOSAMAX ONCE WEEKLY 70MG', regNo: 'HK-49103', activeIngredient: 'alendronic acid', genericName: '阿仑膦酸钠', dosage: '70mg', packaging: '4片/盒', risks: '食道狹窄/低鈣血症慎用', supplementSpeed: 'S04長青護心高鈣奶粉＋S06關節寶加強版', supplementIsdg: 'I33壯壯鈣/I19氨糖&軟骨素/I34氨糖軟骨素鈣片/I27姜黃', retailPrice: 1500, costPrice: 525, sortOrder: 8 },
  // ── Sheet 2：按人群分类 ──
  { topic: '男士', subTopic: '勃起功能障礙（按需）', drugBrand: '威而鋼', drugName: 'VIAGRA TAB 50MG', regNo: 'HK-45576', activeIngredient: 'sildenafil', genericName: '西地那非', dosage: '50mg', packaging: '4片/盒', risks: '與硝酸酯類禁忌', supplementSpeed: 'S19雄風寶加強版＋S03元氣寶', supplementIsdg: 'I14磷蝦油/I06輔酶Q10', retailPrice: 1078, costPrice: 377, sortOrder: 9 },
  { topic: '男士', subTopic: '勃起功能障礙（長效）', drugBrand: '犀利士', drugName: 'CIALIS TAB 20MG', regNo: 'HK-51229', activeIngredient: 'tadalafil', genericName: '他达拉非', dosage: '20mg', packaging: '4片/盒', risks: '與硝酸酯類禁忌', supplementSpeed: 'S19雄風寶加強版＋S03元氣寶', supplementIsdg: 'I14磷蝦油/I06輔酶Q10', retailPrice: 1078, costPrice: 377, sortOrder: 10 },
  { topic: '男士', subTopic: '早泄（PE）', drugBrand: '必利勁', drugName: 'PRILIGY TAB 30MG', regNo: 'HK-60174', activeIngredient: 'dapoxetine', genericName: '达泊西汀', dosage: '30mg', packaging: '3片/盒', risks: 'MAOI禁忌；避免與SSRI併用', supplementSpeed: 'S19雄風寶加強版＋S03元氣寶', supplementIsdg: 'I14磷蝦油/I06輔酶Q10', retailPrice: 1078, costPrice: 377, sortOrder: 11 },
  { topic: '男士', subTopic: '良性前列腺增生', drugBrand: '保列治', drugName: 'PROSCAR TAB 5MG', regNo: 'HK-36604', activeIngredient: 'finasteride', genericName: '非那雄胺', dosage: '5mg', packaging: '30片/盒', risks: '女性/育齡禁用；降低PSA', supplementSpeed: 'S19雄風寶加強版＋S05益生菌加強版', supplementIsdg: 'I27姜黃/I34氨糖軟骨素鈣片', retailPrice: 1060, costPrice: 371, sortOrder: 12 },
  { topic: '男士', subTopic: '男性型脫髮', drugBrand: '保康絲', drugName: 'PROPECIA TAB 1MG', regNo: 'HK-44266', activeIngredient: 'finasteride', genericName: '非那雄胺', dosage: '1mg', packaging: '28片/盒', risks: '女性/育齡禁用；孕婦不可接觸', supplementSpeed: 'S13活髮寶＋S11 HA Powder 2', supplementIsdg: 'I28膠原蛋白100/I29膠原蛋白300/I30膠原蛋白口服液/I09維生素C', retailPrice: 1060, costPrice: 371, sortOrder: 13 },
  { topic: '男士', subTopic: '失眠', drugBrand: '達衛眠', drugName: 'DAYVIGO TABLETS 5MG', regNo: 'HK-67002', activeIngredient: 'lemborexant', genericName: '莱博雷生', dosage: '5mg', packaging: '28片/盒', risks: '嗜睡/翌日駕駛風險', supplementSpeed: 'S07睡得寶第二代＋S05益生菌加強版', supplementIsdg: 'I11夜間Diet酵素/I03夜間酵素/I04夜間酵素片', retailPrice: 980, costPrice: 343, sortOrder: 14 },
  { topic: '女士', subTopic: '減重/肥胖', drugBrand: '賽尼可', drugName: 'XENICAL CAP 120MG', regNo: 'HK-44752', activeIngredient: 'orlistat', genericName: '奥利司他', dosage: '120mg', packaging: '84粒/盒', risks: '脂肪瀉/脂溶性維生素吸收下降', supplementSpeed: 'S01血糖安＋S05益生菌加強版', supplementIsdg: 'I11/I15/I16/I21/I22/I24/I25/I13', retailPrice: 960, costPrice: 336, sortOrder: 15 },
  { topic: '女士', subTopic: '口服避孕/週期管理', drugBrand: '優思明', drugName: 'YASMIN TAB', regNo: 'HK-48905', activeIngredient: 'drospirenone/ethinyloestradiol', genericName: '屈螺酮炔雌醇', dosage: '3mg/0.03mg', packaging: '21片/盒', risks: '血栓病史/吸煙≥35歲禁忌', supplementSpeed: 'S08女士寶加強版＋S09嬌妍寶', supplementIsdg: 'I08女性複合維生素/I12薏苡美白/I35薏仁', retailPrice: 940, costPrice: 329, sortOrder: 16 },
  { topic: '女士', subTopic: '嚴重痤瘡', drugBrand: '羅可坦', drugName: 'ROACCUTANE CAP 20MG', regNo: 'HK-20966', activeIngredient: 'isotretinoin', genericName: '异维A酸', dosage: '20mg', packaging: '30粒/盒', risks: '高度致畸；育齡須避孕', supplementSpeed: 'S10膠原蛋白美肌飲＋S11 HA Powder 2', supplementIsdg: 'I12薏苡美白/I26雪白粒/I28/I29/I30/I09/I35', retailPrice: 920, costPrice: 322, sortOrder: 17 },
  { topic: '女士', subTopic: '輕中度痤瘡', drugBrand: '達芙文', drugName: 'DIFFERIN GEL 0.1%', regNo: 'HK-42052', activeIngredient: 'adapalene', genericName: '阿达帕林', dosage: '0.1%', packaging: '30g/支', risks: '乾燥/脫皮/光敏', supplementSpeed: 'S10膠原蛋白美肌飲＋S11 HA Powder 2', supplementIsdg: 'I12薏苡美白/I26雪白粒/I28/I29/I30/I09/I35', retailPrice: 920, costPrice: 322, sortOrder: 18 },
  { topic: '女士', subTopic: '異位性皮炎（濕疹）', drugBrand: '普特彼', drugName: 'PROTOPIC OINT 0.1%', regNo: 'HK-48906', activeIngredient: 'tacrolimus', genericName: '他克莫司', dosage: '0.1%', packaging: '30g/支', risks: '罕見惡性腫瘤風險；避免日光', supplementSpeed: 'S10膠原蛋白美肌飲＋S11 HA Powder 2', supplementIsdg: 'I12薏苡美白/I26雪白粒/I28/I29/I30/I09/I35', retailPrice: 920, costPrice: 322, sortOrder: 19 },
  { topic: '老年人', subTopic: '三高/血壓管理', drugBrand: '益可服', drugName: 'EXFORGE TAB 5/160MG', regNo: 'HK-56185', activeIngredient: 'amlodipine/valsartan', genericName: '氨氯地平/缬沙坦', dosage: '5mg/160mg', packaging: '28片/盒', risks: '低血壓/高鉀；孕婦禁忌', supplementSpeed: 'S02超心力膠囊＋S01血糖安', supplementIsdg: 'I14/I17/I05/I06/I13/I10', retailPrice: 1030, costPrice: 361, sortOrder: 20 },
  { topic: '老年人', subTopic: '骨關節炎/類風濕', drugBrand: '西樂葆', drugName: 'CELEBREX CAP 200MG', regNo: 'HK-44731', activeIngredient: 'celecoxib', genericName: '塞来昔布', dosage: '200mg', packaging: '30粒/盒', risks: '心血管血栓/胃腸出血風險', supplementSpeed: 'S04長青護心高鈣奶粉＋S06關節寶加強版', supplementIsdg: 'I33壯壯鈣/I19氨糖&軟骨素/I34/I27', retailPrice: 1500, costPrice: 525, sortOrder: 21 },
  { topic: '老年人', subTopic: '骨質疏鬆（含維D）', drugBrand: '福善美加', drugName: 'FOSAMAX PLUS 70/5600IU', regNo: 'HK-56397', activeIngredient: 'alendronic/colecalciferol', genericName: '阿仑膦酸钠/胆钙化醇', dosage: '70mg/5600IU', packaging: '4片/盒', risks: '食道狹窄；含維D注意高鈣', supplementSpeed: 'S04長青護心高鈣奶粉＋S06關節寶加強版', supplementIsdg: 'I33壯壯鈣/I19氨糖&軟骨素/I34/I27', retailPrice: 1500, costPrice: 525, sortOrder: 22 },
  { topic: '老年人', subTopic: '哮喘/COPD', drugBrand: '信必可', drugName: 'SYMBICORT TURBUHALER 160/4.5', regNo: 'HK-49176', activeIngredient: 'budesonide/formoterol', genericName: '布地奈德/福莫特罗', dosage: '160/4.5mcg', packaging: '1支/盒（120劑）', risks: '口腔念珠菌/聲音嘶啞', supplementSpeed: 'S18尤加利茶＋S05益生菌加強版', supplementIsdg: 'I09維生素C/I31青汁30', retailPrice: 760, costPrice: 266, sortOrder: 23 },
  { topic: '老年人', subTopic: '胃食管反流/潰瘍', drugBrand: '耐信', drugName: 'NEXIUM TAB 20MG', regNo: 'HK-48058', activeIngredient: 'esomeprazole', genericName: '埃索美拉唑', dosage: '20mg', packaging: '28片/盒', risks: '長期使用低鎂/B12缺乏', supplementSpeed: 'S17腸道寶＋S05益生菌加強版', supplementIsdg: 'I01/I02/I21/I23/I31/I32/I24', retailPrice: 1060, costPrice: 371, sortOrder: 24 },
  { topic: '老年人', subTopic: '噁心/嘔吐', drugBrand: '—', drugName: 'APO-DOMPERIDONE 10MG', regNo: 'HK-58627', activeIngredient: 'domperidone', genericName: '多潘立酮', dosage: '10mg', packaging: '30片/盒', risks: 'QT延長/心律失常風險', supplementSpeed: 'S17腸道寶＋S05益生菌加強版', supplementIsdg: 'I01/I02/I21/I23/I31/I32/I24', retailPrice: 1060, costPrice: 371, sortOrder: 25 },
  { topic: '女士', subTopic: '更年期血管舒縮症狀', drugBrand: '倍美力', drugName: 'PREMARIN TAB 0.625MG', regNo: 'HK-29755', activeIngredient: 'conjugated estrogens', genericName: '结合雌激素', dosage: '0.625mg', packaging: '28片/盒', risks: '乳癌/子宮內膜癌/血栓病史禁忌', supplementSpeed: 'S08女士寶加強版＋S09嬌妍寶', supplementIsdg: 'I08女性複合維生素/I12薏苡美白/I35薏仁', retailPrice: 940, costPrice: 329, sortOrder: 26 },
  { topic: '女士', subTopic: 'HRT黃體酮補充', drugBrand: '優潔通', drugName: 'UTROGESTAN CAP 100MG', regNo: 'HK-34020', activeIngredient: 'progesterone', genericName: '黄体酮', dosage: '100mg', packaging: '30粒/盒', risks: '肝功能障礙/血栓性疾病慎用', supplementSpeed: 'S08女士寶加強版＋S09嬌妍寶', supplementIsdg: 'I08女性複合維生素/I12薏苡美白/I35薏仁', retailPrice: 940, costPrice: 329, sortOrder: 27 },
]

async function main() {
  for (const p of pairings) {
    const existing = await prisma.drugSupplementPairing.findFirst({
      where: { drugName: p.drugName, topic: p.topic },
    })
    if (!existing) {
      await prisma.drugSupplementPairing.create({ data: p })
      console.log(`  ✅ ${p.topic}｜${p.drugBrand}（${p.genericName}）`)
    } else {
      console.log(`  ⏭️  已存在：${p.drugBrand}`)
    }
  }
  console.log('处方药↔保健品配对 seed 完成（27 品规）')
}

main()
  .catch((e) => { console.error(e); process.exit(1) })
  .finally(async () => { await prisma.$disconnect() })
