import { z } from 'zod'

// ════════════════════════════════════════════════════════════════
// LC-ONE V5.0 启动期环境变量强校验（Fail-Fast）
// 三套 JWT_SECRET 缺配或 < 32 字符 → 进程启动直接抛错（禁止弱默认兜底）
// LLM 四件套可选：缺失时 ai-chat 自动降级 RAG 权威摘要（护栏/RAG 不依赖 LLM）
// ════════════════════════════════════════════════════════════════

const EnvSchema = z.object({
  NODE_ENV: z.enum(['development', 'production', 'test']).default('development'),
  PORT: z.coerce.number().int().positive().default(3110),
  DATABASE_URL: z.string().min(1),

  // 三套独立 JWT 密钥（强校验：缺配即崩，严禁弱默认 fallback）
  ADMIN_JWT_SECRET: z.string().min(32, 'ADMIN_JWT_SECRET 长度不得少于 32 字符'),
  PARTNER_JWT_SECRET: z.string().min(32, 'PARTNER_JWT_SECRET 长度不得少于 32 字符'),
  PHARMACIST_JWT_SECRET: z.string().min(32, 'PHARMACIST_JWT_SECRET 长度不得少于 32 字符'),

  // 内部任务与字段加密（可选）
  INTERNAL_CRON_SECRET: z.string().min(24).optional(),
  ENCRYPTION_KEY_HEX: z.string().length(64).optional(),

  // Cookie 安全属性（生产强制 secure）
  COOKIE_SECURE: z
    .string()
    .default('true')
    .transform((v) => v === 'true'),

  // 大模型双角色网关（可选：缺 Key 时 L1 问答自动降级 RAG）
  LLM_API_BASE: z.string().optional(),
  LLM_API_KEY: z.string().optional(),
  LLM_MODEL_DOCTOR: z.string().optional(),
  LLM_MODEL_PATIENT: z.string().optional(),

  SITE_URL: z.string().url().default('https://www.gbals.hk'),
  LOG_LEVEL: z.enum(['debug', 'info', 'warn', 'error']).default('info'),
}).superRefine((_data, ctx) => {
  // FIX_04 §4.2：检测已废弃的 ADMIN_PASSWORD，彻底移除后才可启动
  if (process.env.ADMIN_PASSWORD !== undefined) {
    ctx.addIssue({
      code: z.ZodIssueCode.custom,
      message: '检测到已废弃的 ADMIN_PASSWORD，请从 .env 与 pm2 彻底移除后重启',
    })
  }
  if (process.env.ADMIN_PASSWORD_HASH_B64 !== undefined) {
    ctx.addIssue({
      code: z.ZodIssueCode.custom,
      message: '检测到已废弃的 ADMIN_PASSWORD_HASH_B64，请从 .env 与 pm2 彻底移除后重启',
    })
  }
})

export const env = EnvSchema.parse(process.env)
