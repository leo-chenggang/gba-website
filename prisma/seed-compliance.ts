import prisma from '../src/lib/prisma'

const sections = [
  { key: 'ch1',  title: '摘要与五方责任架构',          titleEn: 'Summary & Five-Party Responsibility Structure', riskLevel: 'ok',   sortOrder: 1,  conclusion: '五项职能分属五个有资质主体，平台运营方不从事诊疗、不销售药品、不接触药品货款，实现责任隔离。' },
  { key: 'ch2',  title: '合规总论：五方主体与六层防线',  titleEn: 'Compliance Overview & Six-Layer Defense',            riskLevel: 'ok',   sortOrder: 2,  conclusion: '「医疗、药品、处方、平台、物流」五项职能交由五个持牌主体，六层防线逐层对应法定要求，与无资质代购、个人中介有本质区别。' },
  { key: 'ch3',  title: '《药品管理法实施条例》第四十八条', titleEn: 'Implementation Regulations Article 48',             riskLevel: 'ok',   sortOrder: 3,  conclusion: '个人自用跨境药品通道具备「法律＋行政法规」双层依据，以「自用」与「合理数量」两项原则为边界。' },
  { key: 'ch4',  title: '清关实操：五步执行与材料流转',  titleEn: 'Clearance Practice: Five Steps',                     riskLevel: 'ok',   sortOrder: 4,  conclusion: '将「人、病、药、审、运」五个环节串联，每一份申报均有对应材料支撑，实现各环节留痕。' },
  { key: 'ch5',  title: '信兴互联网医院资质与诊疗边界',  titleEn: 'Xinxing Internet Hospital Qualification',            riskLevel: 'ok',   sortOrder: 5,  conclusion: '信兴是香港医生接入内地合规体系的关键节点，使香港医生能在内地法律框架内合法接诊、开方。' },
  { key: 'ch6',  title: '独立体系：与「港澳药械通」的区分', titleEn: 'Distinct from "HK-Macau Drug Connect"',               riskLevel: 'red',  sortOrder: 6,  conclusion: '港医网走「个人自用药品跨境申报」独立通道，与「港澳药械通」是两套不同体系，不得混同表述。' },
  { key: 'ch7',  title: '医生内地行医权：法律论证',      titleEn: "Doctors' Mainland Practice Right",                  riskLevel: 'ok',   sortOrder: 7,  conclusion: '接诊医生经短期执业备案在内地合法接诊开方，非「无资格行医」，是两条执业路径的依法衔接。' },
  { key: 'ch8',  title: '内地执业权形成：备案流程与条件',  titleEn: 'Practice Right Formation & Filing Process',           riskLevel: 'ok',   sortOrder: 8,  conclusion: '内地行医权由四项法定条件叠加形成（香港注册＋内地备案＋地点登记＋系统可查），四者齐备处方方具内地合规效力。' },
  { key: 'ch9',  title: '双轨处方：两地处方的法律定位',  titleEn: 'Dual-Track Prescriptions',                           riskLevel: 'ok',   sortOrder: 9,  conclusion: '同一医生依同一病历开具双轨处方，避免药品与剂量错配，是整条服务链成立的前提。' },
  { key: 'ch10', title: '服务范围：面向全国患者的依据',  titleEn: 'Service Scope: Nationwide',                           riskLevel: 'ok',   sortOrder: 10, conclusion: '服务载体是内地持牌医疗机构、医生已完成内地备案，故服务面向全国符合复诊条件的患者，不提供首诊。' },
  { key: 'ch11', title: '物流商：合规承运的法规依据',    titleEn: 'Logistics Partner Compliance',                        riskLevel: 'warn', sortOrder: 11, conclusion: '物流商须具报关资质、如实申报、全程留痕；平台不承诺清关必然通过，清关结果以海关认定为准。' },
  { key: 'ch12', title: '资质文件清单与合作对接',        titleEn: 'Credential List & Cooperation',                       riskLevel: 'ok',   sortOrder: 12, conclusion: '六类资质文件可提供脱敏版本供核验，如需原件可预约线下尽调；资质真实性以主管部门公开信息及平台留档为准。' },
  { key: 'ch13', title: '免责声明与版本说明',            titleEn: 'Disclaimer & Version',                                riskLevel: 'warn', sortOrder: 13, conclusion: '本文件不构成医疗建议、诊疗邀约或药品疗效保证；具体合作条款、分润机制、服务范围以双方签署的正式协议为准。' },
  { key: 'app1', title: '跨境支付：不占个人外汇额度',    titleEn: 'Appendix 1: Cross-Border Payment',                     riskLevel: 'ok',   sortOrder: 14, conclusion: '蚂蚁国际（持牌）凭真实订单电子信息办理结售汇，属经常项目真实交易，不占用个人年度5万美元便利化额度。' },
  { key: 'app2', title: '数据合规与个人信息处理依据',    titleEn: 'Appendix 2: Data Compliance',                         riskLevel: 'ok',   sortOrder: 15, conclusion: '以《个人信息保护法》为基准，逐项落实「最小必要、知情同意、单独同意、限定留存」四项要求。' },
  { key: 'app3', title: '处方流转与授权依据',            titleEn: 'Appendix 3: Prescription Flow',                       riskLevel: 'ok',   sortOrder: 16, conclusion: '处方是整条服务链的第一张凭证，患者须事先签署《处方流转授权书》，未经授权不得用于约定目的之外。' },
  { key: 'app4', title: '法规索引（按层级）',            titleEn: 'Appendix 4: Legal Index',                             riskLevel: 'ok',   sortOrder: 17, conclusion: '全文引用的法规依据按法律层级汇总，便于尽调查阅。' },
  { key: 'app5', title: '合作模式与对接方式',            titleEn: 'Appendix 5: Cooperation Models',                      riskLevel: 'ok',   sortOrder: 18, conclusion: '三种合作模式（API 嵌入/联合运营/渠道分销）＋六步标准流程，责任边界清晰。' },
]

const documents = [
  { title: '互联网医院执业许可证', category: 'license',    sortOrder: 1 },
  { title: '香港医生执业备案相关凭证', category: 'doctor', sortOrder: 2 },
  { title: '香港药房经营资质文件', category: 'pharmacy',   sortOrder: 3 },
  { title: 'ICP 许可证', category: 'icp',                  sortOrder: 4 },
  { title: '互联网药品信息服务备案凭证', category: 'drug-info', sortOrder: 5 },
  { title: '相关保险保单摘要', category: 'insurance',      sortOrder: 6 },
]

async function main() {
  // 章节 upsert
  for (const s of sections) {
    await prisma.complianceSection.upsert({
      where: { key: s.key },
      update: s,
      create: s,
    })
  }

  // 证明文件占位（仅当不存在时插入）
  const existing = await prisma.complianceDocument.findMany()
  if (existing.length === 0) {
    for (const d of documents) {
      await prisma.complianceDocument.create({ data: d })
    }
  }

  const secCount = await prisma.complianceSection.count()
  const docCount = await prisma.complianceDocument.count()
  console.log(`✅ 合规章节: ${secCount} 章，证明文件占位: ${docCount} 项`)
}

main()
  .catch((e) => { console.error(e); process.exit(1) })
  .finally(() => prisma.$disconnect())
