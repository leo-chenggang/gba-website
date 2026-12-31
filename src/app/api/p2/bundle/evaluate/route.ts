import { z } from 'zod'
import { withRouteHandler } from '@/lib/api-handler'
import prisma from '@/lib/prisma'
import { AppError } from '@/lib/errors'
import { evaluateDdiRules } from '@/lib/ddi/evaluate-ddi'
import {
  calculateBundlePrice,
  categoryToItemType,
  type PlanPeriod,
} from '@/lib/pricing/bundle-pricing'

const EvaluateBundleSchema = z
  .object({
    planPeriod: z
      .number()
      .int()
      .refine((v) => [1, 2, 3, 12].includes(v), 'planPeriod 仅支持 1/2/3/12 个月')
      .default(3),
    selections: z
      .array(
        z.object({
          skuCode: z.string().regex(/^(RX|SUP|DEV)-\d{2}$/, 'skuCode 格式须为 RX/SUP/DEV-两位编号'),
          quantity: z.number().int().min(1).max(36).optional(),
        })
      )
      .min(1)
      .max(60),
    patientContext: z
      .object({
        externalMeds: z.array(z.string().max(32)).max(20).optional(),
      })
      .optional(),
  })
  .strict()

export const POST = withRouteHandler({
  auth: { mode: 'public' },
  bodySchema: EvaluateBundleSchema,
  handler: async ({ body }) => {
    const skuCodes = body.selections.map((s) => s.skuCode)

    // 权威查库：确认全部 SKU 存在（杜绝非法 SKU 参与计价/审查）
    const products = await prisma.bundleProduct.findMany({
      where: { skuCode: { in: skuCodes }, isActive: true },
    })
    const productMap = new Map(products.map((p) => [p.skuCode, p]))
    const missing = skuCodes.filter((s) => !productMap.has(s))
    if (missing.length) {
      throw new AppError('VALIDATION_ERROR', `未知或已下架商品编号: ${missing.join(', ')}`, 400)
    }

    // DDI 仅警示审查（P2_06 V2.0，blocked 恒为 false）
    const ddi = evaluateDdiRules(skuCodes, body.patientContext)

    // 服务端强制重算价格（P2_02，绝不信任前端金额）
    const catalogMap = new Map(
      products.map((p) => [
        p.skuCode,
        {
          skuCode: p.skuCode,
          name: p.name,
          itemType: categoryToItemType(p.category),
          courseMonths: p.courseMonths,
          unitPriceCny: p.unitPriceCny,
        },
      ])
    )
    const pricing = calculateBundlePrice(
      body.planPeriod as PlanPeriod,
      body.selections.map((s) => ({ skuCode: s.skuCode, quantity: s.quantity })),
      catalogMap
    )

    return {
      ...ddi,
      pricing,
    }
  },
})
