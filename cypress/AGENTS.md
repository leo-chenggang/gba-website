# Cypress E2E — gba-website（港壹医官网）

三链路 E2E 测试，覆盖核心页面加载与导航。

## 运行

```bash
# 启动 dev server（后台）
npm run dev &
# 跑 E2E（全量三链路）
npm run e2e
```

## 三链路 Spec

| Spec | 覆盖 | 断言 |
|------|------|------|
| `home.cy.ts` | 首页 + 导航 | 站点名 + 健康资讯/权益包/配对导航跳转 |
| `health-info.cy.ts` | 健康资讯 | 列表加载 + 详情页（若有已发布文章） |
| `rights-pairings.cy.ts` | 权益包 + 配对 | 权益包列表 + 配对页 + 药品对照 |

## 部署门禁

- 部署前跑 `npm run e2e`，失败即阻断（对齐 AGENTS.md 规则 0.6.1）
- baseUrl 默认 `http://localhost:3000`（`next start` 生产端口；dev 用 3110，改 config 即可）
