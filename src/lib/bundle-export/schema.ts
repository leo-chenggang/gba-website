import { z } from 'zod'

// ════════════════════════════════════════════════════════════════
// P2_08 导出请求 Schema（.strict() 禁止伪造 price/total/orgName/partnerCode）
// ════════════════════════════════════════════════════════════════

export const ExportBundleRequestSchema = z
  .object({
    bundleDraftId: z.string().cuid().optional(),
    planPeriod: z
      .number()
      .int()
      .refine((v) => [1, 2, 3, 12].includes(v))
      .default(3),
    items: z
      .array(
        z.object({
          skuCode: z.string().regex(/^(RX|SUP|DEV)-\d{2}$/),
          quantity: z.number().int().min(1).max(36),
          courseMonths: z.number().int().min(1).max(24).optional(),
        })
      )
      .min(1)
      .max(60),
    consultationTier: z.enum(['FOLLOW_UP_86', 'INITIAL_186', 'NONE']).default('INITIAL_186'),
    customer: z
      .object({
        displayName: z.string().trim().max(64).optional(),
        contactPhoneMasked: z.string().trim().max(32).optional(),
      })
      .optional(),
    attributionSnapshotId: z.string().uuid().optional(),
    ddiAcknowledgement: z
      .object({
        acknowledged: z.boolean(),
        ackCheckboxVersion: z.string().max(32).default('v2.0-2026-12-31'),
        acknowledgedRuleCodes: z.array(z.string().regex(/^P2-(DDI|DUP|TIP)-\d{2}$/)).max(50),
      })
      .optional(),
    patientContext: z
      .object({
        externalMeds: z.array(z.string().max(32)).max(20).optional(),
      })
      .optional(),
  })
  .strict()
