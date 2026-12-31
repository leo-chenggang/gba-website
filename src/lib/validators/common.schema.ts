import { z } from 'zod'

export const PaginationQuerySchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  pageSize: z.coerce.number().int().min(1).max(100).default(20),
  q: z.string().trim().max(80).optional(),
}).strict()

export const SlugSchema = z
  .string()
  .trim()
  .min(1)
  .max(120)
  .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, 'Slug 仅允许小写字母、数字与连字符')

export const HexColorSchema = z
  .string()
  .trim()
  .regex(/^#[0-9A-Fa-f]{6}$/, '颜色值必须为 6 位 Hex，例如 #0A2647')

export const SafeHttpsUrlSchema = z
  .string()
  .trim()
  .max(500)
  .refine((val) => {
    if (val === '') return true
    if (val.startsWith('/') && !val.startsWith('//')) return true
    try {
      const u = new URL(val)
      return u.protocol === 'https:'
    } catch {
      return false
    }
  }, 'URL 仅允许站内相对路径或 HTTPS 链接')

export const UploadFolderSchema = z.enum([
  'banners',
  'credentials',
  'logo',
  'misc',
  'news',
  'partners',
  'pharmacy',
  'services',
  'sites',
  'team',
])

export const WorkflowStatusSchema = z.enum([
  'DRAFT',
  'IN_REVIEW',
  'PUBLISHED',
  'ARCHIVED',
])

export const BatchIdsSchema = z.object({
  ids: z.array(z.string().min(1).max(64)).min(1).max(100),
  action: z.enum(['PUBLISH', 'UNPUBLISH', 'SOFT_DELETE', 'RESTORE']),
}).strict()
