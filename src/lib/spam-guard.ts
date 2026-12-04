import { createHash } from 'crypto'
import type { NextRequest } from 'next/server'

// 公開表單防護工具（預約諮詢 / 合作方採購共用）
// 目的：限流 + 匿名化，對齊「合法遙測/匿名化」紅線——只存 IP 哈希，不存明文 IP

// 從請求提取客戶端 IP（生產環境 nginx 反代會帶 X-Forwarded-For；本地為 localhost）
export function getClientIp(req: NextRequest): string {
  const xff = req.headers.get('x-forwarded-for')
  if (xff) return xff.split(',')[0].trim()
  return req.headers.get('x-real-ip') || '127.0.0.1'
}

// 匿名 IP 哈希（sha256 前 16 位），與 VisitorLog 模型同款隱私友好做法
export function hashIp(ip: string): string {
  return createHash('sha256').update(ip).digest('hex').slice(0, 16)
}
