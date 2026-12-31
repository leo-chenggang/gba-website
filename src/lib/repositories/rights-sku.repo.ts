import type { Prisma } from '@prisma/client'
import prisma from '@/lib/prisma'

// repositories/ 纯数据访问层（02 §一）：RightsSku 对称 drug-family.repo
type Db = Prisma.TransactionClient | typeof prisma

export const rightsSkuRepo = {
  list(db: Db = prisma) {
    return db.rightsSku.findMany({
      where: { deletedAt: null },
      orderBy: [{ drugFamilyId: 'asc' }, { price: 'asc' }],
      include: { drugFamily: { select: { id: true, hkBrandName: true, genericName: true, diseaseCategory: true } } },
    })
  },

  findById(id: number, db: Db = prisma) {
    return db.rightsSku.findFirst({ where: { id, deletedAt: null } })
  },

  create(data: Prisma.RightsSkuUncheckedCreateInput, db: Db) {
    return db.rightsSku.create({ data })
  },

  update(id: number, data: Prisma.RightsSkuUncheckedUpdateInput, db: Db) {
    return db.rightsSku.update({ where: { id }, data })
  },

  softDelete(id: number, db: Db) {
    return db.rightsSku.update({
      where: { id },
      data: { deletedAt: new Date(), isActive: false, workflowStatus: 'ARCHIVED' },
    })
  },

  restore(id: number, db: Db) {
    return db.rightsSku.update({
      where: { id },
      data: { deletedAt: null, isActive: true, workflowStatus: 'PUBLISHED' },
    })
  },
}
