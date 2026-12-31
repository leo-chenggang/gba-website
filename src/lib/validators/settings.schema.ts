import { z } from 'zod'
import { SafeHttpsUrlSchema } from './common.schema'

export const UpdateSiteSettingsSchema = z.object({
  siteName: z.string().trim().min(1).max(120).optional(),
  siteNameEn: z.string().trim().max(120).optional().nullable(),
  logoUrl: SafeHttpsUrlSchema.optional().nullable(),
  icpNumber: z.string().trim().max(80).optional().nullable(),
  contactEmail: z.string().trim().email().max(120).optional().nullable(),
  contactPhone: z.string().trim().max(40).optional().nullable(),
  address: z.string().trim().max(300).optional().nullable(),
  addressEn: z.string().trim().max(300).optional().nullable(),
  copyrightText: z.string().trim().max(200).optional().nullable(),
  legalEntityName: z.string().trim().max(120).optional().nullable(),
}).strict()
