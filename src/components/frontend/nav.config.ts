// ═══ FIX_02 单一真相源：主导航信息架构（5 个 L1 + 分组 + 100% 透传原 href）═══
// 100% 保留原路由，零改链、零 301、零 SEO 损失。
// 三语标签对齐 P2_07 CMS key 体系。

export type Locale = 'cn' | 'tw' | 'en'

export interface NavChild {
  href: string
  zhCN: string
  zhHK: string
  en: string
}

export interface NavGroup {
  /** 分组列标题（mega 下拉列头） */
  title: { zhCN: string; zhHK: string; en: string }
  items: NavChild[]
}

export interface NavItem {
  key: string
  /** 一级菜单默认目标（leaf 直达；有 groups 时为下拉触发默认页） */
  href: string
  zhCN: string
  zhHK: string
  en: string
  /** 有 groups = Mega 下拉；无 = leaf 直达 */
  groups?: NavGroup[]
  /** P2_07 CMS key（未来内容化） */
  cmsKey?: string
}

// 5 个一级菜单（4 字等宽对称，消除「健康管理 vs 健康资讯」前缀冲突）
export const MAIN_NAV: NavItem[] = [
  {
    key: 'services',
    href: '/rights',
    zhCN: '医疗服务',
    zhHK: '醫療服務',
    en: 'Medical Services',
    cmsKey: 'global.nav.services',
    groups: [
      {
        title: { zhCN: '诊疗与慢病', zhHK: '診療與慢病', en: 'Care & Chronic' },
        items: [
          { href: '/rights', zhCN: '慢病权益包', zhHK: '慢病權益包', en: 'Chronic Care' },
          { href: '/smart-health', zhCN: '数智家医', zhHK: '數智家醫', en: 'Digital Family Doctor' },
          { href: '/services', zhCN: '服务总览', zhHK: '服務總覽', en: 'All Services' },
          { href: '/services/teleconsultation', zhCN: '远程问诊', zhHK: '遠程問診', en: 'Teleconsultation' },
        ],
      },
      {
        title: { zhCN: '配药与工具', zhHK: '配藥與工具', en: 'Rx & Tools' },
        items: [
          { href: '/pairings', zhCN: '处方药配对', zhHK: '處方藥配對', en: 'Rx Matching' },
          { href: '/services/pharmacy-delivery', zhCN: '药房配送', zhHK: '藥房配送', en: 'Pharmacy Delivery' },
          { href: '/services/health-app', zhCN: '健康 App', zhHK: '健康 App', en: 'Health App' },
        ],
      },
    ],
  },
  {
    key: 'pharmacy',
    href: '/pharmacy',
    zhCN: '药品目录',
    zhHK: '藥品目錄',
    en: 'Pharmacy',
    cmsKey: 'global.nav.pharmacy',
    groups: [
      {
        title: { zhCN: '药品目录', zhHK: '藥品目錄', en: 'Pharmacy' },
        items: [
          { href: '/pharmacy', zhCN: '全部药品', zhHK: '全部藥品', en: 'All Medicines' },
          { href: '/pharmacy/prescription', zhCN: '处方药', zhHK: '處方藥', en: 'Prescription Drugs' },
          { href: '/pharmacy/supplements', zhCN: '保健品', zhHK: '保健品', en: 'Supplements' },
          { href: '/pharmacy/categories', zhCN: '药品分类', zhHK: '藥品分類', en: 'Categories' },
          { href: '/services/drug-registration-hk', zhCN: '药品注册', zhHK: '藥品註冊', en: 'Drug Registration' },
        ],
      },
    ],
  },
  {
    key: 'aesthetics',
    href: '/medical-aesthetics',
    zhCN: '医美专科',
    zhHK: '醫美專科',
    en: 'Aesthetics',
    cmsKey: 'global.nav.aesthetics',
  },
  {
    key: 'partners',
    href: '/partners',
    zhCN: '合作网络',
    zhHK: '合作網絡',
    en: 'Partners',
    cmsKey: 'global.nav.partners',
    groups: [
      {
        title: { zhCN: '合作网络', zhHK: '合作網絡', en: 'Partners' },
        items: [
          { href: '/partners', zhCN: '合作伙伴总览', zhHK: '合作夥伴總覽', en: 'Partner Overview' },
          { href: '/services/b2b', zhCN: 'B2B 企业合作', zhHK: 'B2B 企業合作', en: 'B2B Partnerships' },
        ],
      },
    ],
  },
  {
    key: 'about',
    href: '/about',
    zhCN: '关于我们',
    zhHK: '關於我們',
    en: 'About Us',
    cmsKey: 'global.nav.about',
    groups: [
      {
        title: { zhCN: '品牌与资质', zhHK: '品牌與資質', en: 'Brand & Credentials' },
        items: [
          { href: '/about', zhCN: '公司简介', zhHK: '公司簡介', en: 'Company Profile' },
          { href: '/platform', zhCN: '平台介绍', zhHK: '平台介紹', en: 'Platform Overview' },
          { href: '/about/milestones', zhCN: '发展历程', zhHK: '發展歷程', en: 'Milestones' },
          { href: '/team', zhCN: '专业团队', zhHK: '專業團隊', en: 'Clinical Team' },
          { href: '/about/compliance-credentials', zhCN: '资质证书', zhHK: '資質證書', en: 'Credentials' },
          { href: '/about/csr', zhCN: '社会责任', zhHK: '社會責任', en: 'Social Responsibility' },
        ],
      },
      {
        title: { zhCN: '资讯与知识', zhHK: '資訊與知識', en: 'News & Knowledge' },
        items: [
          { href: '/health-info', zhCN: '资讯总览', zhHK: '資訊總覽', en: 'News & Info Hub' },
          { href: '/health-info/news', zhCN: '行业动态', zhHK: '行業動態', en: 'Health News' },
          { href: '/health-info/policy', zhCN: '政策法规', zhHK: '政策法規', en: 'Regulations' },
          { href: '/health-info/knowledge', zhCN: '健康科普', zhHK: '健康科普', en: 'Health Knowledge' },
        ],
      },
    ],
  },
]

// Top Ribbon 专业入口（Utility）
export const PORTAL_LINKS = [
  {
    id: 'pharmacy-hub',
    href: null, // 触发 AI 抽屉（openDrawer patient）
    zhCN: '药学协作中心',
    zhHK: '藥學協作中心',
    en: 'Pharmacy Hub',
    cmsKey: 'global.nav.portal.pharmacyHub',
  },
  {
    id: 'doctor-academic',
    href: '/doctor',
    zhCN: '医生学术',
    zhHK: '醫生學術',
    en: 'Medical Academic',
    cmsKey: 'global.nav.portal.doctorAcademic',
  },
]

// Main Bar Zone 3 Primary CTA
export const CONTACT_CTA = {
  href: '/contact',
  zhCN: '联系我们',
  zhHK: '聯絡我們',
  en: 'Contact Us',
  cmsKey: 'global.nav.cta.contact',
}

// 未激活联名时的静态信任标语（CLS=0 恒定占位）
export const RIBBON_TAGLINE = {
  zhCN: '大湾区医疗健康服务 · 香港医生协会战略合作',
  zhHK: '大灣區醫療健康服務 · 香港醫生協會戰略合作',
  en: 'Greater Bay Area healthcare · HK Medical Association strategic partner',
}
