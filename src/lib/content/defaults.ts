// ════════════════════════════════════════════════════════════════
// P2_07 全站全模块可编辑文字 CMS —— 强类型静态兜底字典
// 作用：注册全站全部 Key 的默认值；DB 故障 / 未发布时零宕机回退至此。
// 职责边界：仅管理文案与模板，严禁将价格 / ingredientTags / DDI 逻辑放入。
// ════════════════════════════════════════════════════════════════

export type SiteContentType = 'PLAIN_TEXT' | 'RICH_SAFE_MD' | 'JSON_STRUCT'

export interface SiteContentDefault {
  module: string
  contentType: SiteContentType
  value: string
  allowedPlaceholders?: string[]
  requiredPlaceholders?: string[]
}

// 全局允许变量字典（Global Token Allowlist）
export const GLOBAL_TOKEN_ALLOWLIST = [
  'OFFICIAL_CONTACT_PHONE',
  'ORG_NAME',
  'MAX_DEVICES',
  'CONSULT_FEE_FIRST',
  'CONSULT_FEE_FOLLOW',
  'SHIPPING_FEE',
  'SKU_LIST',
  'CURRENT_YEAR',
] as const

const OFFICIAL_PHONE = '{{OFFICIAL_CONTACT_PHONE}}'

export const SITE_CONTENT_DEFAULTS: Record<string, SiteContentDefault> = {
  // ── 全局通用 ──
  'global.brand.name': {
    module: 'global',
    contentType: 'PLAIN_TEXT',
    value: '港壹医 · 大湾区生命科技',
  },
  'global.nav.links': {
    module: 'global',
    contentType: 'JSON_STRUCT',
    value: '[]',
  },
  'global.footer.disclaimer': {
    module: 'global',
    contentType: 'RICH_SAFE_MD',
    value: '本平台为香港跨境慢病与药事健康管理信息平台，不构成诊断或处方；用药请遵香港注册医生及药剂师指导。如有疑问请致电 ' + OFFICIAL_PHONE + '。',
    allowedPlaceholders: ['OFFICIAL_CONTACT_PHONE'],
    requiredPlaceholders: ['OFFICIAL_CONTACT_PHONE'],
  },
  'global.contact.officialPhone': {
    module: 'global',
    contentType: 'PLAIN_TEXT',
    value: '',
    allowedPlaceholders: ['OFFICIAL_CONTACT_PHONE'],
    requiredPlaceholders: ['OFFICIAL_CONTACT_PHONE'],
  },

  // ── Phase 1 核心页 ──
  'home.hero.title': {
    module: 'home',
    contentType: 'PLAIN_TEXT',
    value: '港壹医 · 大湾区跨境慢病与药事健康管理平台',
  },
  'home.hero.subtitle': {
    module: 'home',
    contentType: 'PLAIN_TEXT',
    value: '香港注册医生问诊 · 持牌药房配药 · 跨境合规履约',
  },
  'home.hero.ctaPrimary': {
    module: 'home',
    contentType: 'PLAIN_TEXT',
    value: '查看慢病权益包',
  },
  'home.features.list': {
    module: 'home',
    contentType: 'JSON_STRUCT',
    value: '[]',
  },
  'about.mission.body': {
    module: 'about',
    contentType: 'RICH_SAFE_MD',
    value: '以患者安全与跨境医疗合规为本，连接香港优质医疗资源与大湾区健康需求。',
  },
  'services.overview.intro': {
    module: 'services',
    contentType: 'RICH_SAFE_MD',
    value: '为内地居民提供香港注册医生远程问诊、处方审核与持牌药房跨境配送的一站式服务。',
  },
  'faq.items.list': {
    module: 'faq',
    contentType: 'JSON_STRUCT',
    value: '[]',
  },
  'contact.hours.note': {
    module: 'contact',
    contentType: 'PLAIN_TEXT',
    value: '服务时间：周一至周五 9:00-18:00（UTC+8），其余时段可致电 ' + OFFICIAL_PHONE + ' 留言。',
    allowedPlaceholders: ['OFFICIAL_CONTACT_PHONE'],
    requiredPlaceholders: ['OFFICIAL_CONTACT_PHONE'],
  },

  // ── AI 助手 ──
  'ai.assistant.welcome': {
    module: 'ai',
    contentType: 'RICH_SAFE_MD',
    value: '您好，我是 **{{ORG_NAME}}** 智能健康顾问，可为您解答慢病用药与保健品搭配相关问题。',
    allowedPlaceholders: ['ORG_NAME'],
    requiredPlaceholders: [],
  },
  'ai.assistant.inputPlaceholder': {
    module: 'ai',
    contentType: 'PLAIN_TEXT',
    value: '请输入您的健康用药问题…',
  },
  'ai.assistant.disclaimer': {
    module: 'ai',
    contentType: 'PLAIN_TEXT',
    value: '本助手仅供参考，不构成诊断或处方；紧急情况请立即就医或致电 ' + OFFICIAL_PHONE + '。',
    allowedPlaceholders: ['OFFICIAL_CONTACT_PHONE'],
    requiredPlaceholders: ['OFFICIAL_CONTACT_PHONE'],
  },
  'ai.assistant.rateLimitTip': {
    module: 'ai',
    contentType: 'PLAIN_TEXT',
    value: '提问过于频繁，请稍后再试。',
  },

  // ── 2027 羊年弹窗 ──
  'cny2027.popup.title': {
    module: 'cny2027',
    contentType: 'PLAIN_TEXT',
    value: '岁启丁未 · 福羊献康',
  },
  'cny2027.popup.blessingLine1': {
    module: 'cny2027',
    contentType: 'PLAIN_TEXT',
    value: '身安为本，岁岁常安，以追夙愿，不负韶华；',
  },
  'cny2027.popup.blessingLine2': {
    module: 'cny2027',
    contentType: 'PLAIN_TEXT',
    value: '立足今昔，笃行致远，厚植长远，家国同春。',
  },
  'cny2027.popup.ctaLabel': {
    module: 'cny2027',
    contentType: 'PLAIN_TEXT',
    value: '恭贺新禧',
  },
  'cny2027.popup.closeLabel': {
    module: 'cny2027',
    contentType: 'PLAIN_TEXT',
    value: '跳过',
  },

  // ── 节日导航 ──
  'festival.nav.badgeText': {
    module: 'festival',
    contentType: 'PLAIN_TEXT',
    value: '丁未吉羊',
  },
  'festival.nav.bannerText': {
    module: 'festival',
    contentType: 'PLAIN_TEXT',
    value: '新春健康礼 · 岁启安康',
  },
  'festival.nav.ctaText': {
    module: 'festival',
    contentType: 'PLAIN_TEXT',
    value: '查看权益包',
  },
  'festival.nav.endNotice': {
    module: 'festival',
    contentType: 'PLAIN_TEXT',
    value: '恭祝丁未羊年安康吉祥',
  },

  // ── 51 品配置器 ──
  'bundle.ui.pageTitle': {
    module: 'bundle',
    contentType: 'PLAIN_TEXT',
    value: '动态慢病权益包配置器',
  },
  'bundle.ui.categoryTabs': {
    module: 'bundle',
    contentType: 'JSON_STRUCT',
    value: '[]',
  },
  'bundle.ui.emptyCartText': {
    module: 'bundle',
    contentType: 'PLAIN_TEXT',
    value: '尚未选择商品，请从左侧添加。',
  },
  'bundle.pricing.consultFeeNote': {
    module: 'bundle',
    contentType: 'PLAIN_TEXT',
    value: '以上为裸药费参考，不含诊金 ¥{{CONSULT_FEE_FIRST}}/¥{{CONSULT_FEE_FOLLOW}} 与跨境物流费 ¥{{SHIPPING_FEE}}/次。',
    allowedPlaceholders: ['CONSULT_FEE_FIRST', 'CONSULT_FEE_FOLLOW', 'SHIPPING_FEE'],
    requiredPlaceholders: [],
  },
  'bundle.pricing.shippingFeeNote': {
    module: 'bundle',
    contentType: 'PLAIN_TEXT',
    value: '跨境物流 ¥{{SHIPPING_FEE}}/次。',
    allowedPlaceholders: ['SHIPPING_FEE'],
    requiredPlaceholders: ['SHIPPING_FEE'],
  },
  'bundle.pricing.deviceFreeShipNote': {
    module: 'bundle',
    contentType: 'PLAIN_TEXT',
    value: '仅含心口贴，价格已含物流，免额外运费。',
  },
  'bundle.pricing.pendingReviewBadge': {
    module: 'bundle',
    contentType: 'PLAIN_TEXT',
    value: '待复核',
  },

  // ── 仅警示 DDI 弹窗文案 ──
  'ddi.modal.l3CriticalWarnTitle': {
    module: 'ddi',
    contentType: 'PLAIN_TEXT',
    value: '专业用药高危提示（请知情确认，不阻挡您的选择）',
  },
  'ddi.modal.l2AlertTitle': {
    module: 'ddi',
    contentType: 'PLAIN_TEXT',
    value: '专业用药风险提示（转香港药剂师复核）',
  },
  'ddi.modal.acknowledgeCheckbox': {
    module: 'ddi',
    contentType: 'PLAIN_TEXT',
    value: '我已阅读上述专业用药风险提示，同意交由香港医生及药剂师最终审核确认',
  },
  'ddi.modal.dupTitle': {
    module: 'ddi',
    contentType: 'PLAIN_TEXT',
    value: '重复成分提醒',
  },
  'ddi.modal.tipTitle': {
    module: 'ddi',
    contentType: 'PLAIN_TEXT',
    value: '用药小贴士',
  },

  // ── 机构准入弹窗 ──
  'gate.modal.title': {
    module: 'gate',
    contentType: 'PLAIN_TEXT',
    value: '请输入合作端机构码',
  },
  'gate.modal.subtitle': {
    module: 'gate',
    contentType: 'PLAIN_TEXT',
    value: '输入专属机构码后，将为您呈现贵机构联合定制的跨境健康服务页面与方案测算工具。',
  },
  'gate.modal.inputPlaceholder': {
    module: 'gate',
    contentType: 'PLAIN_TEXT',
    value: '例如：GB-WHA-7K9P-3M2X',
  },
  'gate.modal.deviceLimitError': {
    module: 'gate',
    contentType: 'PLAIN_TEXT',
    value: '当前账号已超过最多 {{MAX_DEVICES}} 台绑定设备限制',
    allowedPlaceholders: ['MAX_DEVICES'],
    requiredPlaceholders: ['MAX_DEVICES'],
  },
  'gate.modal.phoneCta': {
    module: 'gate',
    contentType: 'PLAIN_TEXT',
    value: '如需开通机构权限，请致电 ' + OFFICIAL_PHONE,
    allowedPlaceholders: ['OFFICIAL_CONTACT_PHONE'],
    requiredPlaceholders: ['OFFICIAL_CONTACT_PHONE'],
  },
  'gate.modal.submitLabel': {
    module: 'gate',
    contentType: 'PLAIN_TEXT',
    value: '进入联合专属门户 →',
  },

  // ── 联合品牌 ──
  'cobrand.role.institutionLabel': {
    module: 'cobrand',
    contentType: 'PLAIN_TEXT',
    value: '渠道合作与客户服务',
    allowedPlaceholders: ['ORG_NAME'],
    requiredPlaceholders: [],
  },
  'cobrand.role.doctorLabel': {
    module: 'cobrand',
    contentType: 'PLAIN_TEXT',
    value: '香港医生学术与专业支持',
  },
  'cobrand.role.pharmacistLabel': {
    module: 'cobrand',
    contentType: 'PLAIN_TEXT',
    value: '香港药剂师审核与配药',
  },
  'cobrand.role.patientLabel': {
    module: 'cobrand',
    contentType: 'PLAIN_TEXT',
    value: '跨境健康服务',
  },
  'cobrand.footer.complianceText': {
    module: 'cobrand',
    contentType: 'RICH_SAFE_MD',
    value: '本服务由 **{{ORG_NAME}}** 与港壹医联合呈现；合作机构仅提供渠道转介与客户服务，并非香港注册医疗机构、执业医生或获授权药房。如有疑问请致电 ' + OFFICIAL_PHONE + '。',
    allowedPlaceholders: ['ORG_NAME', 'OFFICIAL_CONTACT_PHONE'],
    requiredPlaceholders: ['ORG_NAME', 'OFFICIAL_CONTACT_PHONE'],
  },

  // ── PDF/Excel 导出 ──
  'export.pdf.headerTitle': {
    module: 'export',
    contentType: 'PLAIN_TEXT',
    value: '慢病权益包选包下单确认单',
    allowedPlaceholders: ['ORG_NAME'],
    requiredPlaceholders: [],
  },
  'export.pdf.sectionSummary': {
    module: 'export',
    contentType: 'PLAIN_TEXT',
    value: '费用汇总',
  },
  'export.pdf.ddiWarningLabel': {
    module: 'export',
    contentType: 'PLAIN_TEXT',
    value: '尽职专业警告与知情确认',
  },
  'export.pdf.footerDisclaimer': {
    module: 'export',
    contentType: 'RICH_SAFE_MD',
    value: '本文件为香港持牌医生/药剂师正式审核前之选包下单确认单，不构成处方或诊疗结论。如有疑问请致电 ' + OFFICIAL_PHONE + '。',
    allowedPlaceholders: ['OFFICIAL_CONTACT_PHONE'],
    requiredPlaceholders: ['OFFICIAL_CONTACT_PHONE'],
  },
  'export.excel.sheetName': {
    module: 'export',
    contentType: 'PLAIN_TEXT',
    value: '下单总览与费用汇总',
  },
  'export.excel.columnsMap': {
    module: 'export',
    contentType: 'JSON_STRUCT',
    value: '{}',
  },
  'export.excel.pricingFormulaNote': {
    module: 'export',
    contentType: 'PLAIN_TEXT',
    value: '价格经确定性计价引擎（P2_02）实时重算',
  },
  'export.excel.pendingReviewWatermark': {
    module: 'export',
    contentType: 'PLAIN_TEXT',
    value: '待复核 PENDING_REVIEW',
  },
}

// DDI 规则文案默认值（P2_06 28 条；完整临床机制与替代建议由 evaluate-ddi 引擎提供）
const DDI_RULE_SUMMARIES: Record<string, string> = {
  'P2-DDI-01': '红曲含天然洛伐他汀，与处方他汀叠加显著增加肝损伤及横纹肌溶解风险。',
  'P2-DDI-02': '纳豆激酶具纤溶活性，与抗凝/抗血小板药联用可能显著增加出血风险。',
  'P2-DDI-03': '与 Omega-3/氨糖联用可能轻度增强出血倾向。',
  'P2-DDI-04': '脱氧肾上腺素收缩血管升高血压，可能削弱降压药疗效。',
  'P2-DDI-05': '山楂果辅助降压叠加，留意低血压头晕症状。',
  'P2-DDI-06': '复方感冒药与抗凝/阿司匹林合用须核查叠加及出血风险。',
  'P2-DDI-07': '槲皮素可能影响 CYP3A4/转运体，建议错峰并评估血药浓度。',
  'P2-DDI-08': '节食/抗糖干预可能增加血糖波动与低血糖风险。',
  'P2-DDI-09': '含处方级肝病/妊娠胆汁淤积适应症，孕期及肝硬化患者须先经医生/药剂师审核。',
  'P2-DDI-10': '非布司他抑制 BCRP，使瑞舒伐他汀血药浓度显著升高，增加肌病风险。',
  'P2-DDI-11': '处方同成分/同类重复用药，建议二选一并由医生核对。',
  'P2-DDI-12': '欧盟 2026/2677 已禁用红曲 monacolins，低至 3mg/日仍存肝毒性风险。',
  'P2-DDI-13': '维生素 K2 可拮抗华法林抗凝效果（待核验 SUP-33 配料表）。',
  'P2-DDI-14': '薏仁提取物妊娠期应避免使用（哺乳期慎用）。',
  'P2-DDI-15': '草木犀含香豆素，罕见易感人群可致肝毒性，联用抗凝须警惕出血。',
  'P2-DUP-01': '所选商品含相同辅酶Q10成分。',
  'P2-DUP-02': '所选商品含相同纳豆激酶成分。',
  'P2-DUP-03': '所选商品含相同氨糖成分。',
  'P2-DUP-04': '所选商品含相同酵素成分。',
  'P2-DUP-05': '所选商品含相同抗糖成分。',
  'P2-DUP-06': '所选商品含相同钙成分。',
  'P2-DUP-07': '所选商品含相同薏仁成分。',
  'P2-DUP-08': '所选商品含相同维生素B成分。',
  'P2-DUP-09': '所选商品含相同护肝成分。',
  'P2-TIP-01': '活性炭须与所有药物间隔至少2小时服用。',
  'P2-TIP-02': '钙片/牡蛎提取物建议与处方药间隔2小时服用。',
  'P2-TIP-03': '他汀类药物可能消耗辅酶Q10，配合单纯辅酶Q10属正向营养养护。',
  'P2-TIP-04': '长期服用二甲双胍建议关注维生素B12水平。',
}

for (const [ruleId, summary] of Object.entries(DDI_RULE_SUMMARIES)) {
  SITE_CONTENT_DEFAULTS[`ddi.rules.${ruleId}.warningText`] = {
    module: 'ddi',
    contentType: 'RICH_SAFE_MD',
    value: `**${ruleId}**：${summary}`,
    allowedPlaceholders: ['SKU_LIST', 'OFFICIAL_CONTACT_PHONE'],
    requiredPlaceholders: [],
  }
}

export type SiteContentKey = keyof typeof SITE_CONTENT_DEFAULTS
