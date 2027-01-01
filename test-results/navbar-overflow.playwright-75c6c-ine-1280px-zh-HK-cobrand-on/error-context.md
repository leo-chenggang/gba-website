# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: navbar-overflow.playwright.ts >> Navbar zero-overflow & single-line | 1280px | zh-HK | cobrand=on
- Location: tests/navbar-overflow.playwright.ts:28:7

# Error details

```
Error: expect(locator).toBeAttached() failed

Locator: locator('#cobrand-popover')
Expected: attached
Timeout: 10000ms
Error: element(s) not found

Call log:
  - Expect "toBeAttached" locator('#cobrand-popover') with timeout 10000ms
  - waiting for locator('#cobrand-popover')

```

```yaml
- banner:
  - button "重播2027丁未羊年祝福": 🐑 丁未吉羊
  - button "華興藥行 × 大灣區香港醫生協會 × 大灣區生命科技有限公司"
  - button "藥學協作中心"
  - link "醫生學術":
    - /url: /doctor
  - button "语言切换": 繁
  - link "港壹医 港壹醫 · 大灣區生命科技有限公司":
    - /url: /
    - img "港壹医"
    - text: 港壹醫 · 大灣區生命科技有限公司
  - navigation "主导航":
    - button "醫療服務"
    - button "藥品目錄"
    - link "醫美專科":
      - /url: /medical-aesthetics
    - button "合作網絡"
    - button "關於我們"
  - link "聯絡我們":
    - /url: /contact
- main:
  - heading "香港註冊 · 國際大廠原產原研藥" [level=1]
  - paragraph: 拒絕代購灰色渠道與合資分裝，堅守歐美原廠最高製藥標準。配備內地執業資質香港醫生獨立開方，全鏈路合規保真。
  - link "瞭解服務":
    - /url: /services
  - link "聯繫我們":
    - /url: /contact
  - paragraph: Highlights
  - heading "重點推薦" [level=2]
  - paragraph: 精選醫療服務與活動
  - region "Banner 轮播":
    - img "港壹医小程序（广州南沙信兴互联网医院）"
    - heading "港壹醫小程序（廣州南沙信興互聯網醫院）" [level=3]
    - paragraph: 由具有內地執業資質的香港醫生為您築起第二道健康與藥品防線
    - img "港壹醫香港爆品選品指南"
    - heading "港壹醫香港爆品選品指南" [level=3]
    - paragraph: 香港原裝進口藥品與保健品
  - paragraph: Why Choose Us
  - heading "連接大灣區優質醫療資源" [level=2]
  - paragraph: 不出境，即享香港優質醫療
  - text: ✓
  - paragraph: 香港醫生遠程問診
  - paragraph: 香港醫務委員會註冊醫生在線問診，不出境享香港優質醫療
  - text: ✓
  - paragraph: 香港原廠藥品直送
  - paragraph: 華興藥行持牌配藥，合規跨境配送，全程可追溯
  - text: ✓
  - paragraph: 全程合規可追溯
  - paragraph: 互聯網醫院資質 + 香港《藥劑業及毒藥條例》Cap.138 合規
  - link "瞭解港壹醫":
    - /url: /about
  - paragraph: 港壹醫
  - paragraph: 香港優質醫療 · 直達大灣區
  - heading "内地与香港常用慢性病药品对照" [level=2]
  - paragraph: 同一通用名 · 香港注册原研药 ↔ 内地常用药对照 · 按慢性病主题分组
  - textbox "搜索通用名、商品名、活性成分、适应症..."
  - button "呼吸系统 1 种"
  - table:
    - rowgroup:
      - row "化学通用名 内地商品名 香港商品名 适应症":
        - columnheader "化学通用名"
        - columnheader "内地商品名"
        - columnheader "香港商品名"
        - columnheader "适应症"
    - rowgroup:
      - row "布地奈德/福莫特罗 Budesonide/Formoterol budesonide / formoterol fumarate 160/4.5mcg per dose 信必可都保 信必可 Symbicort 注册号 HK-49176 哮喘；慢性阻塞性肺病（COPD）":
        - cell "布地奈德/福莫特罗 Budesonide/Formoterol budesonide / formoterol fumarate 160/4.5mcg per dose":
          - paragraph: 布地奈德/福莫特罗
          - paragraph: Budesonide/Formoterol
          - paragraph: budesonide / formoterol fumarate
          - text: 160/4.5mcg per dose
        - cell "信必可都保":
          - paragraph: 信必可都保
        - cell "信必可 Symbicort 注册号 HK-49176":
          - paragraph: 信必可 Symbicort
          - text: 注册号 HK-49176
        - cell "哮喘；慢性阻塞性肺病（COPD）"
  - button "女性健康 2 种"
  - button "心血管药 2 种"
  - button "消化系统 2 种"
  - button "男性健康 2 种"
  - button "降压药 2 种"
  - button "降糖药 1 种"
  - button "骨松药 2 种"
  - button "降尿酸/抗炎 2 种"
  - paragraph: 数据来源与更新时间：香港注册药品信息（注册编号、活性成分、剂量、适应症）来自香港卫生署药物办公室注册药品数据库； 内地商品名对照来自《国家基本医疗保险药品目录》。最后核对日期：2026年12月。 处方药须经香港注册医生评估后凭处方购买，本对照表不构成医疗建议。
  - heading "產品搜尋" [level=3]
  - paragraph: 輸入藥品名稱、成份或症狀，快速找到所需產品
  - textbox "搜尋產品，例如：膽固醇、益生菌、Panadol..."
  - text: 熱門搜索：
  - button "膽固醇"
  - button "血壓"
  - button "糖尿病"
  - button "益生菌"
  - button "減重"
  - button "止痛"
  - button "生髮"
  - button "濕疹"
  - paragraph: By The Numbers
  - heading "實力數據" [level=2]
  - paragraph: 真實數據見證跨境醫療實力
  - paragraph: "21"
  - paragraph: 醫療專家
  - paragraph: 1,474
  - paragraph: 香港藥品
  - paragraph: "262"
  - paragraph: 藥品品類
  - paragraph: "4"
  - paragraph: 合作伙伴
  - paragraph: "5"
  - paragraph: 服務板塊
  - paragraph: Our Services
  - heading "我們的服務" [level=2]
  - paragraph: 覆蓋跨境醫療全流程
  - link "遠程問診 Teleconsultation 連接香港醫生與大灣區患者 瞭解詳情 →":
    - /url: /services/teleconsultation
    - heading "遠程問診" [level=3]
    - paragraph: Teleconsultation
    - paragraph: 連接香港醫生與大灣區患者
    - text: 瞭解詳情 →
  - link "藥品配送 Pharmacy Delivery 跨境藥品配送服務 瞭解詳情 →":
    - /url: /services/pharmacy-delivery
    - heading "藥品配送" [level=3]
    - paragraph: Pharmacy Delivery
    - paragraph: 跨境藥品配送服務
    - text: 瞭解詳情 →
  - link "健康 App Health App 個人健康管理應用 瞭解詳情 →":
    - /url: /services/health-app
    - heading "健康 App" [level=3]
    - paragraph: Health App
    - paragraph: 個人健康管理應用
    - text: 瞭解詳情 →
  - link "香港药品注册 香港藥品註冊 Drug Registration HK 協助藥品在香港註冊 我們很專業 瞭解詳情 →":
    - /url: /services/drug-registration-hk
    - img "香港药品注册"
    - heading "香港藥品註冊" [level=3]
    - paragraph: Drug Registration HK
    - paragraph: 協助藥品在香港註冊 我們很專業
    - text: 瞭解詳情 →
  - link "B2B 服務 B2B Services 企業間合作服務 瞭解詳情 →":
    - /url: /services/b2b
    - heading "B2B 服務" [level=3]
    - paragraph: B2B Services
    - paragraph: 企業間合作服務
    - text: 瞭解詳情 →
  - heading "合作伙伴" [level=2]
  - paragraph: 攜手共建大灣區醫療生態
  - link "正广兴智慧医疗 正廣興智慧醫療":
    - /url: https://baike.baidu.com/item/%E6%88%90%E9%83%BD%E6%AD%A3%E5%B9%BF%E5%85%B4%E5%81%A5%E5%BA%B7%E5%92%A8%E8%AF%A2%E6%9C%89%E9%99%90%E5%85%AC%E5%8F%B8/21019345?fr=aladdin#1
    - img "正广兴智慧医疗"
    - text: 正廣興智慧醫療
  - link "盖睿科技 蓋睿科技":
    - /url: https://www.gareatech.com
    - img "盖睿科技"
    - text: 蓋睿科技
  - link "一站式医护通 一站式醫護通":
    - /url: https://osos.com.hk
    - img "一站式医护通"
    - text: 一站式醫護通
  - link "西安若谷网络科技有限公司 西安若谷網絡科技有限公司":
    - /url: https://www.xaruogu.com/
    - img "西安若谷网络科技有限公司"
    - text: 西安若谷網絡科技有限公司
  - paragraph: GBALS 生態
  - heading "相關網站" [level=2]
  - paragraph: 大灣區生命科技旗下項目矩陣
  - link "立康臻選品 立康臻選品 LCONE Selection lcone.hk 港壹醫 B 端選品網 — 香港註冊處方藥與保健品目錄配對、跨境選品。 訪問網站 →":
    - /url: https://www.lcone.hk
    - img "立康臻選品"
    - heading "立康臻選品" [level=3]
    - paragraph: LCONE Selection
    - paragraph: lcone.hk
    - paragraph: 港壹醫 B 端選品網 — 香港註冊處方藥與保健品目錄配對、跨境選品。
    - paragraph: 訪問網站 →
  - link "大灣區生命科技 · 國際站 大灣區生命科技 · 國際站 GBA Life Science International gbalifescience.com 跨境醫療創新領航者 — 面向國際的企業與平臺介紹。 訪問網站 →":
    - /url: https://gbalifescience.com
    - img "大灣區生命科技 · 國際站"
    - heading "大灣區生命科技 · 國際站" [level=3]
    - paragraph: GBA Life Science International
    - paragraph: gbalifescience.com
    - paragraph: 跨境醫療創新領航者 — 面向國際的企業與平臺介紹。
    - paragraph: 訪問網站 →
  - link "共享基金會 共享基金會 GX Foundation gxfoundation.hk 香港非政府慈善組織，為「一帶一路」國家提供醫療與公共衛生人道援助 訪問網站 →":
    - /url: https://gxfoundation.hk/
    - img "共享基金會"
    - heading "共享基金會" [level=3]
    - paragraph: GX Foundation
    - paragraph: gxfoundation.hk
    - paragraph: 香港非政府慈善組織，為「一帶一路」國家提供醫療與公共衛生人道援助
    - paragraph: 訪問網站 →
  - link "大灣區香港醫生協會 大灣區香港醫生協會 GBA HK Doctors Association gbahkda.org 香港註冊非牟利機構，推動大灣區醫療專業交流、學術合作與公共健康服務 訪問網站 →":
    - /url: https://www.gbahkda.org/
    - img "大灣區香港醫生協會"
    - heading "大灣區香港醫生協會" [level=3]
    - paragraph: GBA HK Doctors Association
    - paragraph: gbahkda.org
    - paragraph: 香港註冊非牟利機構，推動大灣區醫療專業交流、學術合作與公共健康服務
    - paragraph: 訪問網站 →
- contentinfo:
  - img "港壹医 · 大湾区生命科技有限公司"
  - text: 港壹醫 · 大灣區生命科技有限公司
  - paragraph: 連接粵港澳大灣區優質醫療資源，提供跨境遠程問診、藥品配送、健康管理等一站式醫療服務。
  - list:
    - listitem:
      - link "150509032@qq.com":
        - /url: mailto:150509032@qq.com
    - listitem: +86 18981969319
    - listitem: 香港港島
  - button "GBALS" [disabled]
  - button "GBALS" [disabled]
  - button "官方公众号"
  - button "官方 LinkedIn" [disabled]
  - heading "關於我們" [level=4]
  - list:
    - listitem:
      - link "公司簡介":
        - /url: /about/company
    - listitem:
      - link "發展歷程":
        - /url: /about/milestones
    - listitem:
      - link "資質合規":
        - /url: /about/compliance-credentials
    - listitem:
      - link "社會責任":
        - /url: /about/csr
  - heading "服務" [level=4]
  - list:
    - listitem:
      - link "遠程問診":
        - /url: /services/teleconsultation
    - listitem:
      - link "藥品配送":
        - /url: /services/pharmacy-delivery
    - listitem:
      - link "健康管理":
        - /url: /services/health-app
    - listitem:
      - link "企業服務":
        - /url: /services/b2b
  - heading "團隊" [level=4]
  - list:
    - listitem:
      - link "醫療團隊":
        - /url: /team/medical
    - listitem:
      - link "管理團隊":
        - /url: /team/management
    - listitem:
      - link "顧問團隊":
        - /url: /team/advisors
  - heading "健康資訊" [level=4]
  - list:
    - listitem:
      - link "公司新聞":
        - /url: /health-info/company
    - listitem:
      - link "行業動態":
        - /url: /health-info/industry
    - listitem:
      - link "健康知識":
        - /url: /health-info/knowledge
    - listitem:
      - link "政策法規":
        - /url: /health-info/policy
  - heading "相關網站" [level=4]
  - link "立康臻選品 (lcone.hk)":
    - /url: https://www.lcone.hk
  - link "大灣區生命科技 · 國際站 (gbalifescience.com)":
    - /url: https://gbalifescience.com
  - link "共享基金會 (gxfoundation.hk)":
    - /url: https://gxfoundation.hk/
  - link "大灣區香港醫生協會 (gbahkda.org)":
    - /url: https://www.gbahkda.org/
  - paragraph: 聯合呈現：大灣區香港醫生協會 × 大灣區生命科技有限公司
  - text: © 2027 港壹醫 · 大灣區生命科技有限公司. All rights reserved. 本權益服務由港壹醫 · 大灣區生命科技有限公司提供；藥品由香港持牌藥房憑香港註冊醫生處方與藥劑師審核配發。 恭祝丁未羊年安康吉祥
  - link "隱私政策":
    - /url: /compliance/privacy-policy
  - link "服務條款":
    - /url: /compliance/terms-of-service
  - link "Cookie 政策":
    - /url: /compliance/cookie-policy
- paragraph:
  - text: 🍪 本网站使用 Cookie 以改善用户体验。继续使用即表示您同意我们的
  - link "Cookie 政策":
    - /url: /compliance/cookie-policy
  - text: 。
- button "接受"
- button "回到顶部":
  - img
- button "登記權益包意向"
- dialog "合作机构专属入口":
  - paragraph: PORTAL ACCESS · 合作机构专属入口
  - heading "请输入合作端机构码" [level=2]
  - paragraph: 输入专属机构码后，将为您呈现贵机构联合定制的跨境健康服务页面与方案测算工具。
  - textbox "例如：GB-WHA-7K9P-3M2X"
  - button "进入联合专属门户 →"
  - text: 尚无机构码或需临时体验 致电港壹医官网，快速申领临时体验码 +86 18981969319
  - link "拨打电话":
    - /url: tel:+8618981969319
  - button "复制号码"
  - paragraph: 联合呈现：大湾区香港医生协会 × 大湾区生命科技有限公司
- alert
```

# Test source

```ts
  1  | import { test, expect } from '@playwright/test'
  2  | 
  3  | // FIX_02 §7：主导航防溢出与回归测试
  4  | // 覆盖矩阵：4 视口 × 3 语言 × 联名开/关 = 24 组断言
  5  | // 语言由 cookie lang 控制（网站无 locale 路径前缀路由）
  6  | 
  7  | const VIEWPORTS = [
  8  |   { width: 1024, height: 768 },
  9  |   { width: 1200, height: 800 },
  10 |   { width: 1280, height: 720 },
  11 |   { width: 1440, height: 900 },
  12 | ] as const
  13 | 
  14 | const LOCALES = [
  15 |   { name: 'zh-CN', cookie: 'cn' },
  16 |   { name: 'zh-HK', cookie: 'tw' },
  17 |   { name: 'en', cookie: 'en' },
  18 | ] as const
  19 | 
  20 | const COBRAND_STATES = [
  21 |   { name: 'off', cookie: '' },
  22 |   { name: 'on', cookie: '1' },
  23 | ] as const
  24 | 
  25 | for (const vp of VIEWPORTS) {
  26 |   for (const locale of LOCALES) {
  27 |     for (const cb of COBRAND_STATES) {
  28 |       test(`Navbar zero-overflow & single-line | ${vp.width}px | ${locale.name} | cobrand=${cb.name}`, async ({ page }) => {
  29 |         await page.setViewportSize(vp)
  30 |         // 用 context().addCookies() 让 Cookie 随初始请求发到服务端（服务端渲染读 partnerName）
  31 |         await page.context().addCookies([
  32 |           { name: 'lang', value: locale.cookie, domain: 'localhost', path: '/' },
  33 |           ...(cb.cookie
  34 |             ? [{ name: 'preview_cobrand', value: '1', domain: 'localhost', path: '/' }]
  35 |             : []),
  36 |         ])
  37 |         await page.goto(`/`, { waitUntil: 'domcontentloaded' })
  38 | 
  39 |         const header = page.locator('header').first()
  40 |         await expect(header).toBeVisible()
  41 | 
  42 |         // 1. 页面整体无横向滚动溢出
  43 |         const overflow = await page.evaluate(() => ({
  44 |           scrollWidth: document.documentElement.scrollWidth,
  45 |           clientWidth: document.documentElement.clientWidth,
  46 |         }))
  47 |         expect(overflow.scrollWidth).toBeLessThanOrEqual(overflow.clientWidth)
  48 | 
  49 |         // 2. Top Ribbon 恒定 32px（+1px border）；header 总高 = 节日横幅 + Ribbon + Main Bar(64px)
  50 |         const ribbon = page.getByTestId('top-utility-ribbon')
  51 |         const ribbonBox = await ribbon.boundingBox()
  52 |         expect(ribbonBox).not.toBeNull()
  53 |         expect(ribbonBox!.height).toBeLessThanOrEqual(33)
  54 | 
  55 |         const box = await header.boundingBox()
  56 |         expect(box).not.toBeNull()
  57 |         expect(box!.height).toBeLessThanOrEqual(130)
  58 | 
  59 |         // 3. 主导航 5 个顶级项单行显示且不超出 header 右边界
  60 |         const primaryNav = header.locator('nav[aria-label="主导航"]')
  61 |         const topLevel = primaryNav.locator(':scope > *')
  62 |         const count = await topLevel.count()
  63 |         expect(count).toBe(5)
  64 |         for (let i = 0; i < count; i++) {
  65 |           const itemBox = await topLevel.nth(i).boundingBox()
  66 |           expect(itemBox).not.toBeNull()
  67 |           expect(itemBox!.height).toBeLessThanOrEqual(44)
  68 |           expect(itemBox!.x + itemBox!.width).toBeLessThanOrEqual(vp.width)
  69 |         }
  70 | 
  71 |         // 4. 联名态验证：badge 渲染 + Popover 打开（gate 弹窗未解锁会遮挡，用 force+attached 断言核心逻辑）
  72 |         if (cb.name === 'on') {
  73 |           const badge = page.getByTestId('cobrand-badge')
  74 |           await expect(badge).toBeAttached()
  75 |           await badge.click({ force: true })
> 76 |           await expect(page.locator('#cobrand-popover')).toBeAttached()
     |                                                          ^ Error: expect(locator).toBeAttached() failed
  77 |         }
  78 |       })
  79 |     }
  80 |   }
  81 | }
  82 | 
```