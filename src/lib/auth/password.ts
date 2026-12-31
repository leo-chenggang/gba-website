import bcrypt from 'bcryptjs'
import { AppError } from '@/lib/errors'

const WEAK_LIST = new Set([
  '123456789012', 'password1234', 'admin1234567', 'pharm@2026', 'qwerty123456',
])

export function assertStrongPassword(password: string, email?: string): void {
  if (password.length < 12 || password.length > 128) {
    throw new AppError('VALIDATION_ERROR', '密码长度需在 12–128 位之间', 400)
  }
  const classes = [
    /[a-z]/.test(password),
    /[A-Z]/.test(password),
    /\d/.test(password),
    /[^A-Za-z0-9]/.test(password),
  ].filter(Boolean).length
  if (classes < 3) {
    throw new AppError('VALIDATION_ERROR', '密码需包含大小写字母、数字、特殊符号中的至少 3 类', 400)
  }
  const lower = password.toLowerCase()
  if (WEAK_LIST.has(lower)) {
    throw new AppError('VALIDATION_ERROR', '密码过于简单，请更换', 400)
  }
  if (email) {
    const prefix = email.split('@')[0]?.toLowerCase()
    if (prefix && prefix.length >= 3 && lower.includes(prefix)) {
      throw new AppError('VALIDATION_ERROR', '密码不能包含邮箱前缀', 400)
    }
  }
}

export async function hashPassword(password: string): Promise<string> {
  return bcrypt.hash(password, 12)
}

export async function verifyPassword(password: string, hash: string): Promise<boolean> {
  return bcrypt.compare(password, hash)
}
