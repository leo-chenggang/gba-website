import { describe, it, expect } from 'vitest'
import { MAIN_NAV, PORTAL_LINKS, CONTACT_CTA } from '@/components/frontend/nav.config'

// 原 Navbar.tsx 25 个页面入口（100% 保留原路由，零改链）
const ORIGINAL_HREFS = [
  '/rights', '/smart-health', '/pairings',
  '/services', '/services/teleconsultation', '/services/drug-registration-hk',
  '/services/health-app', '/services/pharmacy-delivery', '/services/b2b',
  '/medical-aesthetics',
  '/pharmacy', '/pharmacy/prescription', '/pharmacy/supplements', '/pharmacy/categories',
  '/health-info', '/health-info/news', '/health-info/policy', '/health-info/knowledge',
  '/about', '/platform', '/about/milestones', '/team',
  '/about/compliance-credentials', '/about/csr',
  '/partners',
]

function collectHrefs(): string[] {
  const hrefs: string[] = []
  for (const item of MAIN_NAV) {
    hrefs.push(item.href)
    if (item.groups) {
      for (const g of item.groups) {
        for (const c of g.items) hrefs.push(c.href)
      }
    }
  }
  return hrefs
}

describe('FIX_02 主导航信息架构（5 个 L1 + 100% 原 href 透传）', () => {
  it('一级菜单收敛为 5 项', () => {
    expect(MAIN_NAV).toHaveLength(5)
    expect(MAIN_NAV.map((i) => i.zhCN)).toEqual(['医疗服务', '药品目录', '医美专科', '合作网络', '关于我们'])
  })

  it('100% 保留原 25 个页面入口（零改链、零 SEO 损失）', () => {
    const hrefs = collectHrefs()
    for (const h of ORIGINAL_HREFS) {
      expect(hrefs, `缺失原路由 ${h}`).toContain(h)
    }
    // 无新增未知路由（严格等于原 25 + 一级菜单默认 href 去重）
    const unique = new Set(hrefs)
    expect(unique.size).toBe(ORIGINAL_HREFS.length)
  })

  it('消除父子同名（药品中心→全部药品、健康资讯→行业动态）', () => {
    const pharmacy = MAIN_NAV.find((i) => i.key === 'pharmacy')!
    expect(pharmacy.groups![0].items[0].zhCN).toBe('全部药品')
    const about = MAIN_NAV.find((i) => i.key === 'about')!
    const news = about.groups!.flatMap((g) => g.items).find((c) => c.href === '/health-info/news')!
    expect(news.zhCN).toBe('行业动态')
  })

  it('三语标签完整（每个 item/child 都有 zhCN/zhHK/en）', () => {
    for (const item of MAIN_NAV) {
      expect(item.zhCN).toBeTruthy()
      expect(item.zhHK).toBeTruthy()
      expect(item.en).toBeTruthy()
      if (item.groups) {
        for (const g of item.groups) {
          expect(g.title.zhCN).toBeTruthy()
          expect(g.title.zhHK).toBeTruthy()
          expect(g.title.en).toBeTruthy()
          for (const c of g.items) {
            expect(c.zhCN).toBeTruthy()
            expect(c.zhHK).toBeTruthy()
            expect(c.en).toBeTruthy()
          }
        }
      }
    }
  })

  it('专业入口与 CTA 完整（药学协作/医生学术/联系我们）', () => {
    expect(PORTAL_LINKS.map((l) => l.id)).toEqual(['pharmacy-hub', 'doctor-academic'])
    expect(PORTAL_LINKS.find((l) => l.id === 'doctor-academic')?.href).toBe('/doctor')
    expect(CONTACT_CTA.href).toBe('/contact')
  })

  it('医美专科为 leaf 直达（无下拉）', () => {
    const aesthetics = MAIN_NAV.find((i) => i.key === 'aesthetics')!
    expect(aesthetics.groups).toBeUndefined()
  })
})
