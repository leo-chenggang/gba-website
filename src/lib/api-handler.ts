import { NextRequest, NextResponse } from 'next/server'
import crypto from 'node:crypto'
import { ZodType } from 'zod'
import { AppError, normalizeError } from './errors'
import { logger } from './logger'
import {
  AdminRole,
  AuthContext,
  requireAdmin,
  requirePartner,
  requirePharmacist,
} from './auth/guards'
import type { Permission } from './auth/permissions'

export type AuthPolicy =
  | { mode: 'public' }
  | { mode: 'admin'; roles?: AdminRole[]; permission?: Permission | readonly Permission[] }
  | { mode: 'pharmacist'; roles?: Array<'PHARMACIST' | 'LEAD_PHARMACIST'> }
  | { mode: 'partner' }
  | { mode: 'cron' }

export interface RouteOptions<TBody = unknown, TQuery = unknown> {
  auth?: AuthPolicy // 缺省为 { mode: 'admin' }（Fail-Closed！）
  bodySchema?: ZodType<TBody>
  querySchema?: ZodType<TQuery>
  handler: (args: {
    req: NextRequest
    params: Record<string, string>
    auth: AuthContext
    body: TBody
    query: TQuery
    requestId: string
  }) => Promise<NextResponse | unknown>
}

function timingSafeMatch(a: string, b: string): boolean {
  const bufA = Buffer.from(a)
  const bufB = Buffer.from(b)
  if (bufA.length !== bufB.length) return false
  return crypto.timingSafeEqual(bufA, bufB)
}

export function withRouteHandler<TBody = unknown, TQuery = unknown>(
  options: RouteOptions<TBody, TQuery>
) {
  return async (
    req: NextRequest,
    context?: { params?: Promise<Record<string, string>> }
  ): Promise<NextResponse> => {
    const requestId = req.headers.get('x-request-id') || crypto.randomUUID()
    const startedAt = Date.now()
    const policy: AuthPolicy = options.auth ?? { mode: 'admin' } // 默认拒绝未登录
    let auth: AuthContext = { actorType: 'anonymous', actorId: 'anon', role: 'anonymous' }
    let statusCode = 200

    try {
      // 1. 鉴权
      if (policy.mode === 'admin') {
        auth = await requireAdmin(req, {
          roles: policy.roles,
          permission: policy.permission,
        })
      } else if (policy.mode === 'pharmacist') {
        auth = await requirePharmacist(req, policy.roles)
      } else if (policy.mode === 'partner') {
        auth = await requirePartner(req)
      } else if (policy.mode === 'cron') {
        const expected = process.env.INTERNAL_CRON_SECRET || ''
        const provided = req.headers.get('x-cron-secret') || ''
        if (!expected || !provided || !timingSafeMatch(expected, provided)) {
          throw new AppError('UNAUTHORIZED', '无效的内部任务密钥', 401)
        }
        auth = { actorType: 'cron', actorId: 'cron', role: 'cron' }
      }

      // 2. 动态参数
      const params = context?.params ? await context.params : {}

      // 3. Query 校验
      let query = undefined as TQuery
      if (options.querySchema) {
        const rawQuery = Object.fromEntries(req.nextUrl.searchParams.entries())
        const parsed = options.querySchema.safeParse(rawQuery)
        if (!parsed.success) {
          throw new AppError(
            'VALIDATION_ERROR',
            '查询参数格式不正确',
            400,
            parsed.error.flatten().fieldErrors as Record<string, string[]>
          )
        }
        query = parsed.data
      }

      // 4. Body 校验
      let body = undefined as TBody
      if (options.bodySchema) {
        let rawBody: unknown
        try {
          rawBody = await req.json()
        } catch {
          throw new AppError('VALIDATION_ERROR', '请求体必须为合法 JSON', 400)
        }
        const parsed = options.bodySchema.safeParse(rawBody)
        if (!parsed.success) {
          throw new AppError(
            'VALIDATION_ERROR',
            '提交字段校验未通过',
            400,
            parsed.error.flatten().fieldErrors as Record<string, string[]>
          )
        }
        body = parsed.data
      }

      // 5. 执行业务
      const result = await options.handler({ req, params, auth, body, query, requestId })
      let res: NextResponse
      if (result instanceof NextResponse) {
        res = result
      } else {
        res = NextResponse.json({ ok: true, data: result, requestId })
      }
      statusCode = res.status
      res.headers.set('X-Request-Id', requestId)
      return res
    } catch (rawErr) {
      const appErr = normalizeError(rawErr)
      statusCode = appErr.statusCode
      if (appErr.statusCode >= 500) {
        logger.error(
          { requestId, method: req.method, path: req.nextUrl.pathname, err: rawErr, actorId: auth.actorId },
          'API internal error'
        )
      }
      const res = NextResponse.json(
        {
          ok: false,
          error: {
            code: appErr.code,
            message: appErr.publicMessage,
            ...(appErr.fieldErrors ? { fieldErrors: appErr.fieldErrors } : {}),
          },
          requestId,
        },
        { status: appErr.statusCode }
      )
      res.headers.set('X-Request-Id', requestId)
      return res
    } finally {
      logger.info({
        requestId,
        method: req.method,
        path: req.nextUrl.pathname,
        statusCode,
        durationMs: Date.now() - startedAt,
        actorType: auth.actorType,
        actorId: auth.actorId,
      })
    }
  }
}
