# GBA官网 (gbalifescience.cn) · 栈项目

> 港医网官方网站 · Next.js 14+ · Prisma 5 · Ant Design 5
> 版本: v2.0 | 更新: 2026-07-22 | 总架构师: 程刚

## 技术栈
- Frontend: Next.js 14 App Router + React 18 + Ant Design 5 + Tailwind CSS
- Backend: Next.js API Routes
- Database: PostgreSQL + Prisma 5 (10 models)
- Cache: Redis
- Deploy: Tencent Cloud

## 自动加载技能

| 技能 | 触发条件 | 用途 |
|------|---------|------|
| chief-architect | 始终 | 6企对齐·ADR·技术选型 |
| unified-dev-orchestrator | 开发任务 | 81角色×14阶段 |
| code-intelligence-unified | 代码分析 | 代码图谱·影响面 |
| gba-website-deployment | 部署 | TencentOS 部署 |
| open-seo-monitor | SEO | 关键词·排名·反向链接 |
| api-security-audit | 安全 | API 端点审计 |
| frontend-root-cause-audit | 审计 | 前端全根因 |
| deep-governance-audit | 治理 | 深度治理·依赖热力 |
| fullstack-root-cause-audit | 全栈 | 全栈逐模块审计 |
| data-privacy-law | 合规 | PIPL·隐私合规 |

## Prisma 模型
SiteSettings · HeroBanner · TeamMember · NewsArticle · Partner · ServiceSection · DrugProduct · MediaFile · ContactMessage · HkfcpProduct

## 文档索引
- 栈配置: stack-manifest.json
- 部署: deploy/ (TencentOS)

---

## 🔴 规则0: 全域治理自动加载 (v2.0)

每次会话启动·切换工作区·项目上下文变化 → 自动加载:
1. 读取 ~/.hermes/governance/constitution.md (全域宪法·含开发层铁律§1.4+代码注释铁律§1.5)
2. 读取 ~/.hermes/governance/copilot-instructions.md (全域 AI 行为约束)
3. 加载 universal-governance-autoload Skill (零触发词自动检测)
