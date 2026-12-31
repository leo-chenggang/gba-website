import { Prisma } from '@prisma/client'

export type ErrorCode =
  | 'VALIDATION_ERROR'
  | 'INVALID_PATH'
  | 'UNAUTHORIZED'
  | 'FORBIDDEN'
  | 'NOT_FOUND'
  | 'CONFLICT'
  | 'DDI_BLOCKED'
  | 'UNSAFE_HTML_DETECTED'
  | 'ACK_REQUIRED'
  | 'EXPORT_BUSY'
  | 'PAYLOAD_TOO_LARGE'
  | 'UNSUPPORTED_MEDIA'
  | 'RATE_LIMITED'
  | 'SSRF_BLOCKED'
  | 'UPSTREAM_TIMEOUT'
  | 'DB_BUSY'
  | 'INTERNAL_ERROR'

export class AppError extends Error {
  constructor(
    public readonly code: ErrorCode,
    public readonly publicMessage: string,
    public readonly statusCode: number = 400,
    public readonly fieldErrors?: Record<string, string[]>,
    public readonly cause?: unknown
  ) {
    super(publicMessage)
    this.name = 'AppError'
  }
}

export function normalizeError(err: unknown): AppError {
  if (err instanceof AppError) return err

  if (err instanceof Prisma.PrismaClientKnownRequestError) {
    if (err.code === 'P2002') {
      return new AppError('CONFLICT', '记录已存在，请勿重复创建', 409, undefined, err)
    }
    if (err.code === 'P2025') {
      return new AppError('NOT_FOUND', '目标记录不存在或已删除', 404, undefined, err)
    }
    if (err.code === 'P2003') {
      return new AppError('VALIDATION_ERROR', '关联数据无效，请检查引用项', 400, undefined, err)
    }
  }

  const msg = err instanceof Error ? err.message : ''
  if (msg.includes('SQLITE_BUSY') || msg.includes('database is locked')) {
    return new AppError('DB_BUSY', '系统繁忙，请稍后重试', 503, undefined, err)
  }

  return new AppError('INTERNAL_ERROR', '服务暂时不可用，请凭请求编号联系支持', 500, undefined, err)
}
