// ════════════════════════════════════════════════════════════════
// LC-ONE V4.0 轻量内存 LRU 限流器（src/lib/rate-limit.ts）
// pm2 fork 单实例，无需 Redis；重启即清空（对单实例可接受）
// ════════════════════════════════════════════════════════════════

export interface RateLimitResult {
  allowed: boolean
  retryAfterSec: number
}

interface Bucket {
  count: number
  windowStart: number
}

const buckets = new Map<string, Bucket>()

// 固定窗口计数限流：key 维度（IP / Cookie / 复合键）
export function checkRateLimit(key: string, limit: number, windowSec: number): RateLimitResult {
  const now = Date.now()
  const windowMs = windowSec * 1000
  const rec = buckets.get(key)
  if (!rec || now - rec.windowStart > windowMs) {
    buckets.set(key, { count: 1, windowStart: now })
    return { allowed: true, retryAfterSec: 0 }
  }
  if (rec.count >= limit) {
    return { allowed: false, retryAfterSec: Math.ceil((rec.windowStart + windowMs - now) / 1000) }
  }
  rec.count++
  return { allowed: true, retryAfterSec: 0 }
}
