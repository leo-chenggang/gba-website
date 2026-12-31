# 分层架构约定（02 §一）

> 目标架构：`route → service → repository → prisma`，业务逻辑与数据访问分离。
> 铁律：**route 禁止 import prisma client**（`@/lib/prisma`），只允许调 `withRouteHandler` + `services`。

## 三层职责

| 层 | 目录 | 职责 | 禁止 |
|:---|:---|:---|:---|
| HTTP 层 | `src/app/api/**/route.ts` | 解析 body/query、必填校验、构造 Prisma data、响应 | import prisma client |
| 业务编排层 | `src/lib/services/*.service.ts` | 事务编排、RAG 同步、审计写入、缓存失效 | 跨服务直接调 repo（应走 service） |
| 数据访问层 | `src/lib/repositories/*.repo.ts` | 纯 Prisma CRUD（接收 `tx \| prisma`） | 业务逻辑、审计、缓存 |

## 关键约定

1. **事务边界**：`withTransaction` 只在 service 层调用；repo 方法接收 `db`（`tx` 或全局 client），保证同一事务读写。
2. **缓存失效时序**：`revalidateFor` 在 `withTransaction` **提交之后**调用（严禁在 tx 内 revalidate，见 10 §二）。
3. **软删除**：repo 封装 `softDelete`（`deletedAt + isActive=false + workflowStatus=ARCHIVED`）与 `restore`；前台查询统一 `deletedAt: null` 过滤。
4. **审计旁路**：`writeAdminAuditLog` 在 service 层、事务提交后调用，失败不阻断业务。

## 已迁移（标杆示例）

- **drug-families**：`repositories/drug-family.repo.ts` + `services/drug-family.service.ts` + 两个 route 已迁移，route 不再 import prisma client。新实体按此模式实现。

## 后续迁移路线图（增量演进，零推倒重来）

按「写操作频率 + 业务复杂度」优先级，逐实体迁移（先核心后边缘）：

1. **rights-skus**（含 `[id]`、`collage`、`restore` API）— 迁移到 `rights-sku.repo.ts` + `rights-sku.service.ts`
2. **settings**（SiteSettings 读/写）— `site-settings.service.ts`
3. **news** / **team** / **partners** / **services** 等前台内容实体
4. **leads / inquiries / tickets** 等业务实体
5. **auth / admin 用户**（RBAC 实体，谨慎迁移）

> 迁移原则：每次迁移一个实体，先抽 repo（纯 CRUD）→ 抽 service（编排）→ 改 route 调 service → `npx tsc --noEmit` 验证，行为保持一致。
