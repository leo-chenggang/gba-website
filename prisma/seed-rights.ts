import prisma from '../src/lib/prisma'

// 慢病共治权益包 seed（幂等：upsert by key）
// 数据源：港壹医慢病共治权益包（蓝色版 v1）+ 处方药保健品配对目录
const packages = [
  // ── 三大慢病专治包 ──
  {
    key: 'diabetes',
    type: 'disease',
    title: '糖代謝共治包',
    titleEn: 'DIABETES',
    fit: '適合 2 型糖尿病、長期口服降糖藥或使用胰島素的人群',
    services: [
      '季度視頻復診與調藥方案',
      '處方開具、原包裝藥品直郵',
      '血糖趨勢記錄與復診解讀',
      '藥師諮詢與復診提醒',
      '糖化血紅蛋白等指標解讀',
    ].join('\n'),
    drugRx: '顧糖維 XR 長效（GLUCOPHAGE XR · 500／1000mg，鹽酸二甲雙胍緩釋片）',
    supplement: '血糖安 Sugar Blocker · Sweet 習慣抗糖 · 白芸豆藤黃果',
    tagline: '控糖基礎用藥，兼顧抗糖與體重',
    sortOrder: 1,
  },
  {
    key: 'cardio',
    type: 'disease',
    title: '心腦血管共治包',
    titleEn: 'CARDIO',
    fit: '適合 高血壓、高血脂、冠心病二級預防等長期聯合用藥人群',
    services: [
      '季度復診與聯合用藥覆核',
      '處方開具、藥品直郵到家',
      '血壓／血脂趨勢記錄',
      '藥師諮詢與復診提醒',
      '心腦血管風險年度評估',
    ].join('\n'),
    drugRx: '利伐沙班 20mg（RIVACRYST）＋ 柏域斯氯吡格雷 75mg（PLAVIX）',
    supplement: '超心力膠囊 · 磷蝦油／納豆生活',
    tagline: '抗凝＋抗血小板，先評估出血風險',
    sortOrder: 2,
  },
  {
    key: 'gout',
    type: 'disease',
    title: '痛風尿酸共治包',
    titleEn: 'GOUT',
    fit: '適合 高尿酸血症、反覆痛風發作、需長期降尿酸治療的人群',
    services: [
      '季度復診與尿酸調控方案',
      '處方開具、藥品直郵到家',
      '尿酸值與發作頻次記錄',
      '藥師諮詢與復診提醒',
      '飲食禁忌與用藥指導',
    ].join('\n'),
    drugRx: '安康信依托考昔 60mg（ARCOXIA · 痛風性關節炎）',
    supplement: '關節寶加強版 · 益生菌加強版 · 氨糖&硫酸軟骨素',
    tagline: '急性期抗炎＋緩解期降尿酸',
    sortOrder: 3,
  },
  // ── 四大人群关爱包 ──
  {
    key: 'senior',
    type: 'people',
    title: '銀髮長者守護包',
    titleEn: 'SENIOR CARE',
    ageRange: '60 歲以上',
    icon: '👴',
    fit: '關注 多病共存、多重用藥、心腦血管與跌倒風險',
    services: [
      '季度視頻復診與用藥整理',
      '多重用藥安全評估（相互作用核對）',
      '常用慢病藥品與營養補充組合',
      '子女遠程代約、香港專科轉介',
    ].join('\n'),
    tagline: '長者控風險',
    sortOrder: 4,
  },
  {
    key: 'men',
    type: 'people',
    title: '中年男士舒壓包',
    titleEn: "MEN'S CARE",
    ageRange: '35–55 歲',
    icon: '👨',
    fit: '關注 代謝指標、肝腎功能、心血管風險、應酬疲勞',
    services: [
      '體檢報告逐項解讀與建議',
      '復診開方、常用藥品直郵',
      '代謝與護肝營養補充組合',
      '痛風與代謝干預、快速問診',
    ].join('\n'),
    tagline: '男士調代謝',
    sortOrder: 5,
  },
  {
    key: 'women',
    type: 'people',
    title: '女性健康尊享包',
    titleEn: "WOMEN'S CARE",
    ageRange: '25–55 歲',
    icon: '👩',
    fit: '關注 內分泌、骨密度、婦科與兩癌篩查',
    services: [
      '婦科專科轉介與報告解讀',
      '內分泌、備孕與抗衰健康諮詢',
      '鈣／維 D 等營養補充組合',
      'HPV 疫苗接種預約諮詢',
    ].join('\n'),
    tagline: '女士護內分泌',
    sortOrder: 6,
  },
  {
    key: 'teen',
    type: 'people',
    title: '青少年關愛包',
    titleEn: 'TEEN CARE',
    ageRange: '6–18 歲',
    icon: '🧒',
    fit: '關注 視力發育、過敏體質、脊柱姿勢、生長發育',
    services: [
      '視力與脊柱姿勢評估',
      '兒童疫苗接種預約諮詢',
      '過敏體質調理與專科轉介',
      '生長發育期營養補充組合',
    ].join('\n'),
    tagline: '青少年顧成長',
    sortOrder: 7,
  },
]

async function main() {
  for (const p of packages) {
    await prisma.rightPackage.upsert({
      where: { key: p.key },
      update: p,
      create: p,
    })
    console.log(`  ✅ ${p.type === 'disease' ? '专治包' : '人群包'}：${p.title} (${p.key})`)
  }
  console.log('慢病共治权益包 seed 完成（3 专治包 + 4 人群包）')
}

main()
  .catch((e) => { console.error(e); process.exit(1) })
  .finally(async () => { await prisma.$disconnect() })
