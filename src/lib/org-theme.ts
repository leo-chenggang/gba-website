import prisma from '@/lib/prisma'

// ════════════════════════════════════════════════════════════════
// LC-ONE V4.0 org_code 白标主题解析与校验（src/lib/org-theme.ts）
// org_code Cookie / URL 参数 → ReferralPartner（白标主题 + 可见商品池）
// ════════════════════════════════════════════════════════════════

// 十六进制颜色严格校验（防 CSS 注入：仅允许 #RRGGBB）
export function safeHex(color: string | null | undefined, fallback: string): string {
  return /^#[0-9A-Fa-f]{6}$/.test(color || '') ? (color as string) : fallback
}

// 解析 org_code → 有效 ReferralPartner（含白标字段；无效/停用返回 null）
export async function getOrgByCode(code: string | null | undefined) {
  if (!code) return null
  const normalized = code.trim().toUpperCase()
  if (!normalized || normalized.length > 30) return null
  const org = await prisma.referralPartner.findUnique({ where: { code: normalized } })
  if (!org || !org.isActive) return null
  return org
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
