import type { Prisma } from '@prisma/client'
import prisma from '@/lib/prisma'

// repositories/ 纯数据访问层（02 §一）：只封装 Prisma CRUD，不含业务编排
// 铁律：route 禁止 import prisma，只调 services；services 只调 repositories + 横切关注点
// db 参数支持事务（tx）或全局 client，保证「同一事务内读写」

type Db = Prisma.TransactionClient | typeof prisma

export const drugFamilyRepo = {
  /** 列表（前台/后台共用）：软删除过滤 */
  list(db: Db = prisma) {
    return db.drugFamily.findMany({
      where: { deletedAt: null },
      orderBy: { sortOrder: 'asc' },
      include: { _count: { select: { skus: true } } },
    })
  },

  /** 详情：软删除过滤 + 关联 SKU 软删除过滤 */
  findById(id: number, db: Db = prisma) {
    return db.drugFamily.findFirst({
      where: { id, deletedAt: null },
      include: { skus: { where: { deletedAt: null } } },
    })
  },

  create(data: Prisma.DrugFamilyUncheckedCreateInput, db: Db) {
    return db.drugFamily.create({ data })
  },

  update(id: number, data: Prisma.DrugFamilyUncheckedUpdateInput, db: Db) {
    return db.drugFamily.update({ where: { id }, data })
  },

  /** 软删除（04 §3.2）：保留数据，前台/AI 即时不可见 */
  softDelete(id: number, db: Db) {
    return db.drugFamily.update({
      where: { id },
      data: { deletedAt: new Date(), isActive: false, workflowStatus: 'ARCHIVED' },
    })
  },

  /** 恢复：清 deletedAt + 重新上架 */
  restore(id: number, db: Db) {
    return db.drugFamily.update({
      where: { id },
      data: { deletedAt: null, isActive: true, workflowStatus: 'PUBLISHED' },
    })
  },
}
