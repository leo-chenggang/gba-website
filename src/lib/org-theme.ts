import prisma from '@/lib/prisma'
import { normalizeCode, hashCode } from '@/lib/gate/code'

// ════════════════════════════════════════════════════════════════
// LC-ONE V4.0 org_code 白标主题解析与校验（src/lib/org-theme.ts）
// org_code Cookie / URL 参数 → PartnerAccessCode（哈希）→ PartnerOrganization（白标主题）
// 单一数据源：机构码准入 + 白标主题统一由 PartnerOrganization/PartnerAccessCode 承载
// ════════════════════════════════════════════════════════════════

// 十六进制颜色严格校验（防 CSS 注入：仅允许 #RRGGBB）
export function safeHex(color: string | null | undefined, fallback: string): string {
  return /^#[0-9A-Fa-f]{6}$/.test(color || '') ? (color as string) : fallback
}

// 解析 org_code → 有效 PartnerOrganization（含白标字段；无效/停用返回 null）
export async function getOrgByCode(code: string | null | undefined) {
  if (!code) return null
  const normalized = normalizeCode(code)
  if (!normalized || normalized.length > 30) return null
  const codeHash = hashCode(normalized)
  const accessCode = await prisma.partnerAccessCode.findUnique({
    where: { codeHash },
    include: { org: true },
  })
  if (!accessCode) return null
  if (accessCode.status !== 'ACTIVE') return null
  if (accessCode.org.status !== 'ACTIVE') return null
  return accessCode.org
}

// 可见商品池过滤（allowedSkuIds JSON 数组 → number[]；null/空 = 全量可见）
export function parseAllowedSkuIds(allowedSkuIds: string | null | undefined): number[] | null {
  if (!allowedSkuIds) return null
  try {
    const arr = JSON.parse(allowedSkuIds)
    if (Array.isArray(arr)) {
      const ids = arr.map((v) => Number(v)).filter((n) => !Number.isNaN(n))
      return ids.length > 0 ? ids : null
    }
  } catch {
    // 非法 JSON 视为全量可见（不阻断，仅上游告警）
  }
  return null
}

// 判断某 SKU 是否在机构可见商品池内
export function isSkuVisible(skuId: number, allowedSkuIds: number[] | null): boolean {
  return allowedSkuIds === null || allowedSkuIds.includes(skuId)
}
