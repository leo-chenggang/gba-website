import path from 'path'
import { PrismaClient, Prisma } from '@prisma/client'
import { PrismaBetterSqlite3 } from '@prisma/adapter-better-sqlite3'
import Database from 'better-sqlite3'

const globalForPrisma = globalThis as unknown as { prisma: PrismaClient }

const DB_URL = process.env.DATABASE_URL || 'file:./dev.db'

// 解析 SQLite 文件绝对路径（Prisma file:./dev.db 相对 prisma.config.ts=项目根；
// better-sqlite3 相对 cwd，统一用 path.resolve 兜底，避免部署 cwd 漂移）
const DB_PATH = DB_URL.startsWith('file:')
  ? path.resolve(process.cwd(), DB_URL.replace(/^file:/, ''))
  : DB_URL

// 持久化加固（一次设置写入文件头，所有后续连接生效）：
// journal_mode=WAL 允许读写并发，避免单体 pm2 下 SQLITE_BUSY 锁库
if (DB_PATH !== ':memory:') {
  try {
    const db = new Database(DB_PATH)
    db.pragma('journal_mode = WAL')
    db.close()
  } catch (e) {
    console.warn('[prisma] WAL 初始化失败（非致命）:', e)
  }
}

const adapter = new PrismaBetterSqlite3({
  url: DB_URL,
  timeout: 5000, // busy_timeout=5000ms：写冲突等待 5s 而非立即抛错
})

export const prisma =
  globalForPrisma.prisma ?? new PrismaClient({ adapter })

if (process.env.NODE_ENV !== 'production') globalForPrisma.prisma = prisma

// 连接级加固（better-sqlite3 adapter 单连接，初始化即执行）：
// foreign_keys=ON 强制外键一致性；synchronous=NORMAL 兼顾 WAL 性能与掉电安全
prisma
  .$queryRawUnsafe('PRAGMA foreign_keys = ON')
  .catch((e) => console.warn('[prisma] foreign_keys 初始化失败:', e))
prisma
  .$queryRawUnsafe('PRAGMA synchronous = NORMAL')
  .catch((e) => console.warn('[prisma] synchronous 初始化失败:', e))

export default prisma

// ════════════════════════════════════════════════════════════════
// withTransaction：统一事务包装器（SQLITE_BUSY 指数退避重试）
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
      return await prisma.$transaction(fn, { timeout })
    } catch (err: unknown) {
      lastErr = err
      const msg = err instanceof Error ? err.message : ''
      const isBusy = msg.includes('SQLITE_BUSY') || msg.includes('database is locked')
      if (!isBusy || attempt === maxRetries) throw err
      const backoffMs = 50 * Math.pow(2, attempt) + Math.floor(Math.random() * 50)
      await new Promise((r) => setTimeout(r, backoffMs))
    }
  }
  throw lastErr
}
