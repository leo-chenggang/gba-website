import { PrismaClient, Prisma } from '@prisma/client'
import { PrismaPg } from '@prisma/adapter-pg'
import { config as loadEnv } from 'dotenv'
import { tenantIsolation } from './tenant'

// tsx 脚本（seed/migrate）直接运行时不自动加载 .env，这里显式加载（不覆盖已有变量）
loadEnv()

const globalForPrisma = globalThis as unknown as { prisma: ReturnType<typeof createPrisma> }

// 从连接串显式解析构造 PoolConfig，规避 pg-connection-string 对 userinfo 的误解析
function buildAdapterConfig(): {
  host: string
  port: number
  user?: string
  password?: string
  database: string
  ssl?: boolean
} {
  const raw = process.env.DATABASE_URL!
  const url = new URL(raw)
  const cfg: ReturnType<typeof buildAdapterConfig> = {
    host: url.hostname || 'localhost',
    port: Number(url.port || 5432),
    database: decodeURIComponent(url.pathname.slice(1)) || 'postgres',
  }
  if (url.username) cfg.user = decodeURIComponent(url.username)
  if (url.password) cfg.password = decodeURIComponent(url.password)
  if (url.searchParams.get('sslmode') === 'require') cfg.ssl = true
  return cfg
}

function createPrisma() {
  const adapter = new PrismaPg(buildAdapterConfig())
  return new PrismaClient({ adapter }).$extends(tenantIsolation)
}

export const prisma = globalForPrisma.prisma ?? createPrisma()

if (process.env.NODE_ENV !== 'production') globalForPrisma.prisma = prisma

export default prisma

// ════════════════════════════════════════════════════════════════
// withTransaction：统一事务包装器（PG 死锁/写冲突 P2034 指数退避重试）
// 强制用于：多表写、业务写 + KnowledgeChunk 热同步 + AdminAuditLog 记录
// ════════════════════════════════════════════════════════════════
export async function withTransaction<T>(
  fn: (tx: Prisma.TransactionClient) => Promise<T>,
  options: { maxRetries?: number; timeout?: number } = {}
): Promise<T> {
  const { maxRetries = 3, timeout = 10_000 } = options
  let lastErr: unknown
  for (let attempt = 0; attempt <= maxRetries; attempt++) {
    try {
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      return (await prisma.$transaction(fn as any, { timeout })) as T
    } catch (err: unknown) {
      lastErr = err
      const msg = err instanceof Error ? err.message : ''
      // P2034 = PG 死锁/写冲突（FOR UPDATE 场景）
      const retriable =
        msg.includes('P2034') ||
        msg.includes('deadlock') ||
        msg.includes('write conflict') ||
        msg.includes('SQLITE_BUSY') ||
        msg.includes('database is locked')
      if (!retriable || attempt === maxRetries) throw err
      const backoffMs = 50 * Math.pow(2, attempt) + Math.floor(Math.random() * 50)
      await new Promise((r) => setTimeout(r, backoffMs))
    }
  }
  throw lastErr
}

// 导出 tenant 上下文助手，供机构侧接口使用
export { runWithOrg, currentOrgId } from './tenant'
