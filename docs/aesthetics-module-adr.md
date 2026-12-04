# ADR — KEE 醫美中心模組（/medical-aesthetics）

> 日期：2026-12-04 ｜ 总架构师：程刚 ｜ 项目：gbalifescience.cn（港壹醫）

## 一、決策

新增**獨立女性向模組** `/medical-aesthetics`（醫美中心），作為港壹醫官網的第一個「線下旗艦據點」頁面，承載 KEE Medical Center（香港上環信德中心西座 28 樓）的女性醫美 + 全科服務內容。

**為何不併入現有 6 大模組**：
- 不併入「服務」：KEE 是實體診所據點 + 產品目錄，非跨境服務線（遠程問診/藥品註冊/B2B）。
- 不併入「藥品中心」：醫美注射劑（HarmonyCa/Radiesse/Xeomin）非零售藥品，屬診所處置項目；保健品（Activitar/iSDG）可對映但主體是醫美診所。
- 不併入「合作夥伴」：KEE 是自有旗艦空間（Coming Soon），非第三方合作方。
- 故獨立成一級入口（Navbar「醫美中心」），閉環 = 展示 → 了解 → 預約（落庫）→ 後台跟進。

## 二、逆向結論（三級全錄 · 只留方法不留競品名）

逆向三個全球最 popular 女性醫美站（手術/激光護膚/30 分鐘面部護理會員），提取的**通用方法論**：

| 維度 | 逆向結論 |
|---|---|
| 配色 | 暖象牙/奶油底（非純白）+ 暖近黑文字 + **單一女性主色**（莓果玫瑰）+ 一點金/綠點綴；**絕非 AI 藍** |
| 字體 | 襯線/幾何無襯線作標題（編輯感）+ 乾淨無襯線正文；**絕非系統默認字體** |
| 定價 | 平價/透明定價前置（flat-fee / 會員分級），降低決策門檻 |
| 信任 | 密集社會證明（真實評價/媒體背書/「數千好評」）+ 資質標記（持牌/專家設計） |
| 結構 | 預告條 → Hero 大標題 → 據點/空間介紹 → 服務 → 產品 → 保健品 → 地址/交通 → 預約 CTA |
| 閉環 | 全程預約/諮詢 CTA + 推薦裂變（推薦有禮）|

**未獲取（誠實標註）**：另 4 個候選競品（Ever/Body、Heyday、SkinCeuticals、Juvéderm）因 DNS/Cloudflare/停售域名無法抓取，標「未獲取」未編造。

## 三、設計令牌（女性向設計系統）

- 底色：暖象牙 `#F7F2EC` · 腮紅 `#F3E6E4`
- 墨色：暖咖啡 `#201A18` · 次級 `#5C4A44`
- 主色（女性）：莓果玫瑰 `#A65A6A`（hover `#8E4A59`）
- 深色區：深酒紅 `#3A1F26`
- 輔色：香檳金 `#C9A84C`（對齊港壹醫品牌）
- 邊框：`#E5D8D2`
- 標題字：Noto Serif SC / Songti SC（襯線）；正文：PingFang 系統無襯線

## 四、數據模型（4 新增）

`AestheticService`（核心服務）/ `AestheticProduct`（醫美注射產品）/ `WellnessSupplement`（保健品）/ `AestheticAppointment`（預約諮詢，閉環落庫）。

## 五、閉環

前台 `/medical-aesthetics`（服務端組件直讀 prisma，只取 `isActive: true`）→ 預約表單（client 組件）`POST /api/aesthetics/appointments` 落庫 → 後台 `/admin/aesthetics`（4 頁籤：服務/產品/保健品 CRUD **含「上架/下架」isActive 切換（軟刪不硬刪，下架即前端隱藏）** + 預約跟進 pending→contacted→closed）。

## 六、語言

前台 KEE 落地頁用**繁體**（香港診所，對齊海報與香港端語言鐵律）；後台與導航沿用站點**簡體**慣例（後台是內部工具、全站後台皆簡體）。

## 七、驗證（端到端實測）

- `next build` 全綠，`/medical-aesthetics` 已註冊。
- 頁面 HTTP 200，內容齊全（4 服務 + 4 產品 + 4 保健品 + 信德中心地址）。
- 預約 POST 201 落庫 → GET 可見 → PATCH 狀態流轉（pending→contacted）生效。
- 服務 POST/PUT/DELETE 往返全部成功。

## 八、生產級加固 + B2B 採購 + Logo 修復（2026-12-04 追加）

### 8.1 公開表單生產級防護（預約諮詢 + 合作方採購共用）
- **蜜罐防 bot**：隱藏 `website` 欄位，機器人填寫 → 靜默吞掉（回 `{ok:true}`），不落庫。
- **服務端校驗**：name≤50、phone≤30、message≤500、items≤1000 等長度上限（前端 maxLength 為第一道、服務端為兜底）。
- **限流**：每 IP 每小時最多 5 次（429）。IP 只存 sha256 哈希（`ipHash` 欄位），不存明文，對齊「匿名化」紅線。
- 共用工具 `src/lib/spam-guard.ts`（getClientIp + hashIp）。

### 8.2 B2B 合作方採購閉環（內地合作方銷售）
- 新模型 `ProcurementInquiry`（company/contact/phone/email/wechat/category/items/quantity/ipHash/status）。
- API `/api/procurement`（POST 公開 + GET 後台 + PATCH 報價跟進 pending→quoted→closed）。
- 前台 `/medical-aesthetics` 新增「合作方採購」區塊：多選醫美產品 + 保健品 + 慢病共治權益包 → 提交落庫 → 線下報價。
- 後台 `/admin/aesthetics` 新增第 5 頁籤「合作採購」查看/跟進。

### 8.3 Logo 修復
- 原 logo（`58be6091...png`）客觀像素分析：92% 淺灰 `#E0E0E0` + 淺藍 + 紅，與白色導航欄低對比、且不符港壹醫品牌色。
- 依品牌設計系統（gangyi-brand-design-system：H+1 醫療十字 + 紅點，`#003B8F` 藍 + `#00A99D` 青）重新生成：
  - `public/uploads/logo/gangyi-logo.svg`（透明底·品牌色，導航欄）
  - `public/uploads/logo/gangyi-logo-white.svg`（透明底·反白，頁腳）
- 同步替換 favicon.ico + apple-touch-icon + android-chrome 圖標。
- 驗證：兩個 SVG 均 200、image/svg+xml，首頁 Navbar 引用淺色版 + Footer 引用反白版。

### 8.4 B2B2C 轉介溯源（推薦機構/推薦人，2026-12-04 追加）
- **逆向方法論**（世界頂級醫美診所轉介設計）：轉介來源用「下拉固定選項」非自由文本（自由文本無法統計溯源）；轉介時追問「誰推薦你」（推薦人姓名，分佣溯源 + 答謝最佳推廣者）；必填並記錄到客戶檔案。
- **模型**：`AestheticAppointment` / `ProcurementInquiry` 加 `referralOrg`（推薦機構）+ `referralName`（推薦人）；新 `ReferralPartner` 模型（推薦機構名單，後台可維護）。
- **API**：`/api/referral-partners` CRUD（前台讀取下拉選項 + 後台增刪改/停用）；預約/採購 POST 校驗 `referralOrg` 必填、`referralOrg≠「無」` 時 `referralName` 必填。
- **前端**：共用 `ReferralFields` 組件（推薦機構下拉 = 名單 +「無（自行到訪）」+「其他」；選非「無」時顯示推薦人輸入）。接入預約表單 + 合作方採購表單。
- **後台**：預約/採購列表加「推薦來源」列；新增第 6 頁籤「推薦機構」管理。
- 驗證：缺推薦機構 400、缺推薦人 400、選「無」201、完整轉介 201 落庫（referralOrg+referralName 落庫）；生產環境同驗證。

### 8.5 後台增刪不即時顯示（瀏覽器緩存根因，2026-12-04 追加）
- **根因**：HTTPS 下無 `Cache-Control` 頭的 JSON 響應被瀏覽器啟發式緩存，`load()` 的 `fetch` 返回舊數據 → 後台增刪後列表不即時刷新（本地 HTTP 無此問題，生產 HTTPS 觸發）。
- **實測證據**：瀏覽器內 `fetch` 默認返回 5 條舊數據、`cache:'no-store'` 返回 7 條新數據；curl 直連無緩存拿到新數據。
- **修復（對齊 React Query/SWR 競品）**：
  1. `next.config.js` 給 `/api/:path*` 全局加 `Cache-Control: no-store, no-cache, must-revalidate, max-age=0` + `Pragma: no-cache` + `Expires: 0`（根治）；
  2. 前端 `load()` 6 個 `fetch` 加 `cache:'no-store'`（雙保險）；
  3. 樂觀更新：del/toggle/add 後立即 `setState`，不等 fetch 往返（del 按 endpoint 精確移除、toggle 精確切換 isActive、add 通過 onAdded 推入）。
- 驗證：生產新增 5→6 行、刪除 6→5 行均即時顯示，無需刷新。
