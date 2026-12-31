// ════════════════════════════════════════════════════════════════
// P3_02 全站三方联名品牌系统（纯函数 + 固定双背书常量）
// 标准公式：{机构名} × 大湾区香港医生协会 × 大湾区生命科技有限公司
// 安全回退：无机构名时返回不含前导 × 的双背书版（严禁 undefined/null）
// ════════════════════════════════════════════════════════════════

export const CO_BRAND_FIXED_PARTNERS = [
  '大湾区香港医生协会',
  '大湾区生命科技有限公司',
] as const

export function formatCoBrandText(institutionName?: string | null): string {
  const clean = institutionName?.trim()
  const base = CO_BRAND_FIXED_PARTNERS.join(' × ')
  return clean ? `${clean} × ${base}` : base
}

// 浏览器 <title> / og:title 纯文本版（爬虫直抓无会话时回退双背书版）
export function formatCoBrandTitle(institutionName?: string | null): string {
  return `${formatCoBrandText(institutionName)} ｜ 港壹医`
}
