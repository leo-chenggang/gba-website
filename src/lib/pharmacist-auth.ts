import { cookies } from 'next/headers'
import jwt from 'jsonwebtoken'

// ════════════════════════════════════════════════════════════════
// LC-ONE V4.0 香港药剂师会话鉴权（src/lib/pharmacist-auth.ts）
// 复用现有 admin/partner JWT 范式，扩展 pharmacist 角色（7 天 HttpOnly Cookie）
// ════════════════════════════════════════════════════════════════

const JWT_SECRET = process.env.PHARMACIST_JWT_SECRET || 'pharmacist-jwt-secret-change-me'
const SESSION_COOKIE = 'pharmacist_session'
const TOKEN_TTL = 60 * 60 * 24 * 7 // 7 天

export interface PharmacistSession {
  id: string
  email: string
  displayName: string
  role: string
}

export function signPharmacistToken(session: PharmacistSession): string {
  return jwt.sign(session, JWT_SECRET, { expiresIn: TOKEN_TTL })
}

export function verifyPharmacistToken(token: string): PharmacistSession | null {
  try {
    return jwt.verify(token, JWT_SECRET) as PharmacistSession
  } catch {
    return null
  }
}

export async function getPharmacistSession(): Promise<PharmacistSession | null> {
  const cookieStore = await cookies()
  const token = cookieStore.get(SESSION_COOKIE)?.value
  if (!token) return null
  return verifyPharmacistToken(token)
}

export { SESSION_COOKIE }
