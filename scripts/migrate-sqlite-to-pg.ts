import Database from 'better-sqlite3'
import { Prisma } from '@prisma/client'
import prisma from '../src/lib/prisma.ts'

// SQLite → PostgreSQL 一次性数据迁移
// 源：SQLITE_SOURCE 环境变量（默认 /tmp/dev.db.sqlite.migrate.bak，本地演练；生产传 /var/www/gba-website/dev.db）
// 关键：SQLite Prisma 存 DateTime 为 "YYYY-MM-DD HH:MM:SS"（UTC 无时区），需转 Date

const SQLITE_PATH = process.env.SQLITE_SOURCE || '/tmp/dev.db.sqlite.migrate.bak'
const sqlite = new Database(SQLITE_PATH, { readonly: true })

// 需要跳过的表（仅剩两个用 seed 重新生成的表；日志/审计表已改为全量迁移）
const SKIP_TABLES = new Set([
  'BundleProduct', // 51 行 → 用 seed-p2-catalog.ts 重新 seed
  'SiteContentBlock', // 84 行 → 用 seed-site-content.ts 重新 seed
])

function getDmmf() {
  return Prisma.dmmf ?? (prisma as unknown as { _dmmf: typeof Prisma.dmmf })._dmmf
}

function toDate(v: unknown): Date | null {
  if (v == null || v === '') return null
  if (v instanceof Date) return isNaN(v.getTime()) ? null : v
  // 整数：Unix timestamp（毫秒 >1e12，秒 <1e12）
  if (typeof v === 'number' || /^\d{10,}$/.test(String(v))) {
    const n = Number(v)
    const d = new Date(n > 1e12 ? n : n * 1000)
    return isNaN(d.getTime()) ? null : d
  }
  const s = String(v)
  // "YYYY-MM-DD HH:MM:SS"（SQLite Prisma 存 UTC 无时区）→ ISO
  const m = s.match(/^(\d{4}-\d{2}-\d{2})[ T](\d{2}:\d{2}:\d{2})/)
  if (m) {
    const d = new Date(m[1] + 'T' + m[2] + 'Z')
    return isNaN(d.getTime()) ? null : d
  }
  // ISO 8601 带时区等其他格式
  const d = new Date(s)
  return isNaN(d.getTime()) ? null : d
}

async function main() {
  const dmmf = getDmmf()
  const models = dmmf.datamodel.models
  console.log(`[migrate] 发现 ${models.length} 个 model`)

  let totalMigrated = 0
  const errors: string[] = []

  for (const model of models) {
    const tableName = model.dbName ?? model.name
    if (SKIP_TABLES.has(tableName) || SKIP_TABLES.has(model.name)) {
      console.log(`[skip] ${tableName}`)
      continue
    }

    let rows: Record<string, unknown>[]
    try {
      rows = sqlite.prepare(`SELECT * FROM "${tableName}"`).all() as Record<string, unknown>[]
    } catch (e) {
      console.log(`[skip] ${tableName} 读取失败: ${(e as Error).message}`)
      continue
    }
    if (rows.length === 0) continue

    const dateTimeFields = new Set(
      model.fields.filter((f) => f.type === 'DateTime').map((f) => f.name)
    )
    const booleanFields = new Set(
      model.fields.filter((f) => f.type === 'Boolean').map((f) => f.name)
    )

    const converted = rows.map((row) => {
      const r: Record<string, unknown> = {}
      for (const [k, v] of Object.entries(row)) {
        if (dateTimeFields.has(k)) r[k] = toDate(v)
        else if (booleanFields.has(k)) r[k] = v === 1 || v === true || v === '1' || v === 'true'
        else r[k] = v
      }
      return r
    })

    try {
      // @ts-expect-error 动态 model 名
      await prisma[model.name].createMany({ data: converted, skipDuplicates: true })
      console.log(`[ok] ${tableName} = ${converted.length} 行`)
      totalMigrated += converted.length
    } catch (e) {
      const msg = (e as Error).message
      errors.push(`${tableName}: ${msg.slice(0, 200)}`)
      console.log(`\n[FAIL] ${tableName}:\n${msg.slice(0, 1500)}\n`)
    }
  }

  console.log(`\n[migrate] 完成：共迁移 ${totalMigrated} 行`)
  if (errors.length) {
    console.log(`[migrate] ${errors.length} 张表失败：`)
    errors.forEach((e) => console.log('  - ' + e))
  }
}

main()
  .then(() => prisma.$disconnect())
  .then(() => sqlite.close())
  .catch(async (e) => {
    console.error('[migrate] 失败：', e)
    await prisma.$disconnect()
    sqlite.close()
    process.exit(1)
  })
