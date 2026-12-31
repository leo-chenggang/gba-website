// ════════════════════════════════════════════════════════════════
// P2_01 2027 丁未羊年春节自动生效时间窗（统一以香港时间 UTC+8 锚定）
// 除夕 2027-02-05 | 初一 2027-02-06 | 元宵 2027-02-20 | 默认 2027-02-21 00:00 自动结束
// ════════════════════════════════════════════════════════════════

export const CNY_2027_START_ISO =
  process.env.NEXT_PUBLIC_CNY_2027_START_AT || '2026-12-31T00:00:00+08:00'

export const CNY_2027_END_ISO =
  process.env.NEXT_PUBLIC_CNY_2027_END_AT || '2027-02-21T00:00:00+08:00'

export function isCny2027Active(nowMs: number = Date.now()): boolean {
  const start = Date.parse(CNY_2027_START_ISO)
  const end = Date.parse(CNY_2027_END_ISO)
  if (Number.isNaN(start) || Number.isNaN(end)) return false
  return nowMs >= start && nowMs < end
}

export function getCny2027RemainingMs(nowMs: number = Date.now()): number {
  const end = Date.parse(CNY_2027_END_ISO)
  return Math.max(0, end - nowMs)
}
