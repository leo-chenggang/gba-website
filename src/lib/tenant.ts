import { AsyncLocalStorage } from 'node:async_hooks'
import { Prisma } from '@prisma/client'

// ────────────────────────────────────────────────────────────────
// 多租户隔离（P3_03 §4.3 第 1-2 点）
// 应用层主隔离：机构侧请求用 runWithOrg(orgId, ...) 包裹，
// 所有租户表操作自动注入 orgId（读注入 where.orgId，写注入 data.orgId）。
// DB 层纵深防御：PostgreSQL RLS 策略（migration 20261231180000）兜底。
// ────────────────────────────────────────────────────────────────

// 含 orgId 字段的租户表（机构码准入三表）
const TENANT_MODELS = new Set([
  'PartnerAccessCode',
  'PartnerDeviceSession',
  'PartnerAccessAuditLog',
])

const orgContext = new AsyncLocalStorage<{ orgId: string }>()

/** 在机构上下文内执行 fn，所有租户表操作自动注入 orgId */
export function runWithOrg<T>(orgId: string | null | undefined, fn: () => Promise<T>): Promise<T> {
  return orgId ? orgContext.run({ orgId }, fn) : fn()
}

/** 读取当前机构上下文（无则 null，即后台管理/系统级） */
export function currentOrgId(): string | null {
  return orgContext.getStore()?.orgId ?? null
}

export const tenantIsolation = Prisma.defineExtension({
  name: 'tenant-isolation',
  query: {
    $allModels: {
      async $allOperations({ model, operation, args, query }) {
        const orgId = orgContext.getStore()?.orgId
        if (!orgId || !TENANT_MODELS.has(model)) return query(args)

        const a = args as Record<string, unknown> & { where?: Record<string, unknown> }

        // 写：create/createMany 注入 data.orgId
        if (operation === 'create' && a.data !== undefined) {
          a.data = { ...(a.data as object), orgId }
        } else if (operation === 'createMany' && a.data !== undefined) {
          const data = a.data
          a.data = Array.isArray(data)
            ? data.map((d) => ({ ...d, orgId }))
            : { ...(data as object), orgId }
        } else if (operation === 'upsert') {
          const u = a as { where?: Record<string, unknown>; create?: Record<string, unknown> }
          u.where = { ...(u.where ?? {}), orgId }
          if (u.create !== undefined) u.create = { ...u.create, orgId }
        } else {
          // 读 / 更新 / 删除 / 聚合：强制注入 where.orgId（即使未传 where 也注入，防 count/aggregate 漏隔离）
          a.where = { ...(a.where ?? {}), orgId }
        }

        return query(args)
      },
    },
  },
})
