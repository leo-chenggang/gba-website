# 港医网合作方合规模块 · 原子级设计定型 v1.0

> 文件编号：GBAL-COMP-DESIGN-001
> 状态：待「架构通过」确认
> 定位：编码前门禁文档 — UI/UX 定型 + 三级架构树 + 数据模型 + 骨架 + 逆向准备
> 关联：`/Users/cg/gba-website`（官网 Next.js 16 + Prisma 7 + SQLite）

---

## 〇、项目边界（一句话定位）

在现有官网 `gbalifescience.cn` 上，新增一个**受登录保护的合规模块**：
- 前台：合作方（法务）用独立授权账号登录后，阅读《港医网合作方合规说明 v5.1》全文 + 查看资质证明文件。
- 后台：管理员管理授权账号、查看访问审计日志、上传证明文件、编辑章节内容。
- 核心目标：**法务 30 秒看懂合规结论；手机端与桌面端同样直观**。

**关键区分**：合规模块的合作方账号 ≠ 现有 admin 单密码后台。两者完全隔离，合作方登录后只能看合规模块，绝不能进入 admin 后台（改 team/news/partners 等）。

---

## 一、UI/UX 设计定型（移动优先）

### 1.1 设备策略总纲

```
桌面 ≥1024px    平板 768-1023px   手机 <768px
├ 左侧固定目录    ├ 左侧目录(可收起)   ├ 顶部栏 + 汉堡菜单 → 目录抽屉
├ 右侧正文       ├ 右侧正文          ├ 单列正文滚动
├ 表格多列展示   ├ 表格横向滚动       ├ 表格卡片化 / 横向滚动
└ 悬停交互       └ 触控             └ 触控(目标≥44px)
```

### 1.2 Design Token（原子级）

| Token | 值 | 用途 |
|---|---|---|
| `--navy` | `#0A2647` | 主色·标题·表格表头 |
| `--gold` | `#C9A84C` | 强调·法规引用块·目录高亮 |
| `--red` / `--green` / `--amber` | `#b91c1c` / `#15803d` / `#b45309` | 三色风险标签 |
| `--fs-body` | 桌面 15px / 手机 16px | 正文（手机≥16px 防 iOS 缩放） |
| `--touch` | 44px | 手机端最小触控目标 |
| 圆角 | 卡片 12-14px / 标签 999px | 统一 |

### 1.3 手机端核心交互（本次重点）

| 交互 | 手机端方案 | 桌面端方案 |
|---|---|---|
| **目录导航** | 顶部「☰ 目录」按钮 → 左侧滑出抽屉 + 遮罩层 | 左侧固定栏常驻 |
| **章节跳转** | 抽屉内点击 → 关闭抽屉 → 平滑滚动定位 | 点击 → 平滑滚动 |
| **阅读进度** | 顶部 3px 金色进度条 | 同 |
| **回到顶部** | 底部悬浮「↑」按钮（滚动 400px 后出现） | 右下角悬浮 |
| **表格** | 关键表格「卡片化」，宽表横向滚动 | 多列完整展示 |
| **结论横幅** | 全宽，标签 + 一句话 | 同 |

### 1.4 表格移动端处理（最难的点，明确策略）

合规文档有 **20+ 张表格**，手机端宽表是最大痛点。分两类处理：

| 表格类型 | 示例 | 手机端方案 |
|---|---|---|
| **关键表格**（≤3 列或可卡片化） | 五方责任、六层防线、法规索引、双轨处方 | **卡片化**：每行变一张卡，`td` 纵向堆叠 |
| **宽表**（≥4 列，如五步执行、清关材料） | 五步执行表、清关材料表 | **横向滚动** + 首列 sticky 提示 |

**卡片化 CSS 方案**（纯 CSS，无 JS）：
```css
@media (max-width: 768px) {
  table.card-table thead { display: none; }
  table.card-table tr { display: block; margin-bottom: 12px; border: 1px solid var(--line); border-radius: 10px; }
  table.card-table td { display: flex; gap: 12px; padding: 10px 14px; border: none; }
  table.card-table td::before { content: attr(data-label); flex-shrink: 0; width: 72px; font-weight: 700; color: var(--navy); }
}
```

### 1.5 视觉延续（与现有 HTML v2 一致）

已在 HTML 原型 v2 定型的视觉元素全部保留：结论前置横幅、合规全景地图、三色风险标签、五方双色责任卡、六层盾牌图、四问导航、术语 hover、法规索引双向跳转、四流图、法规引用块。

---

## 二、三级架构树（5 要素强制标注）

### 2.1 一级终端总览

| # | 一级终端 | 入口 URL | 鉴权 | 二级模块数 | 三级功能点 |
|:--:|:--|:--|:--|:--:|:--:|
| 1 | 合作方查看端 | `/compliance/partner` | `partner_session`（JWT） | 2 | 5 |
| 2 | 管理员管理端 | `/admin/compliance` | `admin_session`（现有） | 4 | 13 |

> 两个终端都在现有 `gba-website` Next.js 应用内，通过路由分组 + 独立鉴权隔离，不新开部署。

---

### 2.2 一级终端 1：合作方查看端（`/compliance/partner`）

#### 二级：登录
- ├── 三级：邮箱+密码登录（表单页 | POST `/api/partner/auth` | 无 Store | 影响：文档阅读页访问 | 验收：正确跳转 `/compliance/partner`·错误提示·连续失败限流）
- └── 三级：退出登录（操作按钮 | DELETE `/api/partner/auth` | 无 | 影响：回登录页 | 验收：清 cookie·回登录页）

#### 二级：文档阅读
- ├── 三级：合规文档首页（列表页 | GET `/api/partner/compliance` | 无 | 影响：无 | 验收：18 章节渲染·结论横幅·全景地图·四问导航·目录抽屉）
- ├── 三级：章节内容（详情/锚点 | GET `/api/partner/compliance`（单次全量） | 无 | 影响：无 | 验收：法规引用块·表格卡片化·术语 hover·法规索引跳转·阅读进度）
- └── 三级：证明文件查看（列表+下载 | GET `/api/partner/documents` | 无 | 影响：无 | 验收：6 类文件·占位提示「待补充」·已上传文件可查看）

---

### 2.3 一级终端 2：管理员管理端（`/admin/compliance`）

#### 二级：授权账号管理
- ├── 三级：账号列表（列表页 | GET `/api/admin/partner-accounts` | 无 | 影响：编辑·删除·重置 | 验收：分页·搜索·启用状态·最近登录时间）
- ├── 三级：账号创建（表单弹窗 | POST `/api/admin/partner-accounts` | 无 | 影响：列表刷新 | 验收：邮箱格式·公司名·密码强度·自动生成授权码）
- ├── 三级：账号编辑（表单弹窗 | PUT `/api/admin/partner-accounts/:id` | 无 | 影响：列表刷新 | 验收：字段预填·启用/禁用开关）
- ├── 三级：账号删除（操作按钮 | DELETE `/api/admin/partner-accounts/:id` | 无 | 影响：列表·关联日志保留 | 验收：二次确认·软删除）
- └── 三级：重置授权码/密码（操作按钮 | POST `/api/admin/partner-accounts/:id/reset` | 无 | 影响：无 | 验收：生成新授权码·显示一次）

#### 二级：访问审计日志
- ├── 三级：日志列表（列表页 | GET `/api/admin/compliance-logs` | 无 | 影响：无 | 验收：分页·按账号筛选·时间范围·IP·UA）
- └── 三级：日志导出（操作按钮 | GET `/api/admin/compliance-logs/export` | 无 | 影响：无 | 验收：CSV 下载）

#### 二级：证明文件管理
- ├── 三级：文件列表（列表页 | GET `/api/admin/compliance-documents` | 无 | 影响：上传·删除 | 验收：按 6 类分组·占位状态标识）
- ├── 三级：文件上传（表单 | POST `/api/upload` | 无 | 影响：列表刷新 | 验收：格式 pdf/jpg/png·≤20MB·分类选择·覆盖占位）
- └── 三级：文件删除（操作按钮 | DELETE `/api/admin/compliance-documents/:id` | 无 | 影响：列表 | 验收：二次确认）

#### 二级：章节内容编辑
- ├── 三级：章节列表（列表页 | GET `/api/admin/compliance-sections` | 无 | 影响：编辑·预览 | 验收：18 章排序·标题·风险等级·更新时间）
- ├── 三级：章节编辑（表单页 | PUT `/api/admin/compliance-sections/:key` | 无 | 影响：前台文档实时更新 | 验收：富文本正文·结论文案·风险等级选择·保存后 revalidate）
- └── 三级：章节预览（预览按钮 | GET `/api/admin/compliance-sections/:key` | 无 | 影响：无 | 验收：新窗口预览渲染效果）

---

### 2.4 架构自洽校验

| 终端 | 二级模块 | 三级功能点 | 合计 |
|:--|:--:|:--:|:--:|
| 合作方查看端 | 2 | 5 | — |
| 管理员管理端 | 4 | 13 | — |
| **总计** | **6** | **18** | 18 = 5 + 13 ✅ |

---

## 三、数据模型（Prisma 新增 4 表）

```prisma
// 授权合作方账号（与 admin 单密码完全隔离）
model PartnerAccount {
  id            Int      @id @default(autoincrement())
  email         String   @unique
  passwordHash  String                 // bcryptjs 加密
  companyName   String                 // 合作方公司名
  accessCode    String   @unique      // 授权码（备用登录凭证）
  isActive      Boolean  @default(true)
  lastLoginAt   DateTime?
  createdAt     DateTime @default(now())
  updatedAt     DateTime @updatedAt
}

// 访问审计日志
model ComplianceAccessLog {
  id               Int      @id @default(autoincrement())
  partnerAccountId Int
  partnerAccount   PartnerAccount @relation(fields: [partnerAccountId], references: [id])
  ip               String?
  userAgent        String?
  action           String                 // login / view / download
  createdAt        DateTime @default(now())
}

// 证明文件（含占位）
model ComplianceDocument {
  id            Int      @id @default(autoincrement())
  title         String                 // 如「互联网医院执业许可证」
  category      String                 // 六类之一：license/doctor/pharmacy/icp/drug-info/insurance
  fileUrl       String?                // 上传后的 /uploads/ 路径，占位为 null
  isPlaceholder Boolean  @default(true) // 占位 = true，上传后 = false
  sortOrder     Int      @default(0)
  createdAt     DateTime @default(now())
  updatedAt     DateTime @updatedAt
}

// 合规章节内容（可后台编辑）
model ComplianceSection {
  id            Int      @id @default(autoincrement())
  key           String   @unique        // ch1..ch13, app1..app5
  title         String
  titleEn       String?
  conclusion    String                  // 每章「结论横幅」文字
  riskLevel     String   @default("ok") // ok / warn / red
  contentHtml   String                  // 正文富文本 HTML
  sortOrder     Int      @default(0)
  updatedAt     DateTime @updatedAt
}
```

### 关键架构决策（ADR）

| 决策 | 选择 | 理由 |
|---|---|---|
| 鉴权 token | JWT（HS256，payload 含 accountId+companyName） | 依赖已有 `jsonwebtoken`；访问日志需识别「谁」 |
| 章节内容存储 | `contentHtml` 富文本字段 | 后台编辑灵活，避免拆表过度设计 |
| 章节全量下发 | 单次 `GET /api/partner/compliance` 返回 18 章 | 文档阅读场景，避免逐章请求；配合锚点导航 |
| 密码哈希 | bcryptjs（已有依赖） | 与现有技术栈一致 |
| 访问日志 | 登录/查看/下载三类动作 | 满足「可审计谁看过」需求 |

---

## 四、骨架（新增文件清单）

```
/Users/cg/gba-website/
├── prisma/schema.prisma                    # +4 模型
├── src/
│   ├── lib/
│   │   ├── auth.ts                         # 现有 admin 鉴权（不动）
│   │   └── partner-auth.ts                 # 新增：合作方 JWT 签发/校验
│   ├── app/
│   │   ├── (frontend)/compliance/partner/
│   │   │   ├── page.tsx                    # 文档阅读页（受保护·移动优先）
│   │   │   └── login/page.tsx              # 合作方登录页
│   │   ├── (admin)/admin/compliance/
│   │   │   ├── page.tsx                    # 合规模块总览
│   │   │   ├── accounts/page.tsx           # 授权账号管理
│   │   │   ├── logs/page.tsx               # 访问日志
│   │   │   ├── documents/page.tsx          # 证明文件
│   │   │   └── sections/page.tsx           # 章节内容编辑
│   │   └── api/
│   │       ├── partner/
│   │       │   ├── auth/route.ts           # POST 登录 / DELETE 退出
│   │       │   ├── compliance/route.ts     # GET 全量章节
│   │       │   └── documents/route.ts      # GET 证明文件
│   │       └── admin/
│   │           ├── partner-accounts/route.ts
│   │           ├── compliance-logs/route.ts
│   │           ├── compliance-documents/route.ts
│   │           └── compliance-sections/route.ts
│   └── components/
│       ├── frontend/ComplianceDoc/         # 文档渲染组件（复用 HTML v2 结构）
│       └── admin/ComplianceAdmin/          # 管理端组件
```

---

## 五、逆向准备（竞品设计调研）

### 5.1 范围判断（诚实）

本模块**不需要逆向工程**（无「无 API 网站逆向」「竞品功能重建」需求）。需要的是**竞品设计调研**——参考「法务尽调门户 / 合规披露页」的设计模式，服务于 UI/UX 定型。

### 5.2 竞品调研清单（已备好工具，待执行）

| # | 竞品 | 调研点 | 工具 |
|:--:|:--|:--|:--|
| 1 | 平安好医生 pagd.net | 侧边锚点导航、内页横幅、移动端布局 | Scrapling MCP |
| 2 | DocSend / DealRoom | 文档阅读进度、分节摘要、访问控制 UX | Scrapling MCP |
| 3 | Vanta / Drata | 合规状态徽章、检查清单可视化 | Scrapling MCP |
| 4 | 京东健康 / 阿里健康 | 移动端合规/资质页、证照展示 | Scrapling MCP |

### 5.3 准备动作

- Scrapling MCP 已可用（`open_session` + `stealthy_fetch` 备好）
- 已加载 `gba-website-data-flow-audit` 的 `references/pagd-design-optimization.md`（平安好医生 14 设计点）
- 待用户指定额外竞品域名后，执行定向抓取

---

## 六、待「架构通过」确认的关键决策点

请审查并确认以下 4 项，确认后进入编码：

1. **手机端表格**：关键表格「卡片化」+ 宽表「横向滚动」的双轨方案，是否认可？
2. **鉴权**：合作方用 JWT（`partner_session`）与 admin 的 cookie 完全隔离，是否认可？
3. **章节存储**：正文存 `contentHtml` 富文本字段（后台用富文本编辑器改），是否认可？还是要求更细的结构化字段？
4. **账号形态**：邮箱+密码 + 备用授权码，是否认可？还是纯授权码（无邮箱）？
