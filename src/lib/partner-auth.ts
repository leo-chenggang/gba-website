import { cookies } from 'next/headers'
import jwt from 'jsonwebtoken'

const JWT_SECRET = process.env.PARTNER_JWT_SECRET || 'partner-jwt-secret-change-me'
const SESSION_COOKIE = 'partner_session'
const TOKEN_TTL = 60 * 60 * 24 * 7 // 7 天

export interface PartnerSession {
  accountId: number
  email: string
  companyName: string
}

export function signPartnerToken(session: PartnerSession): string {
  return jwt.sign(session, JWT_SECRET, { expiresIn: TOKEN_TTL })
}

export function verifyPartnerToken(token: string): PartnerSession | null {
  try {
    return jwt.verify(token, JWT_SECRET) as PartnerSession
  } catch {
    return null
  }
}

export async function getPartnerSession(): Promise<PartnerSession | null> {
  const cookieStore = await cookies()
  const token = cookieStore.get(SESSION_COOKIE)?.value
  if (!token) return null
  return verifyPartnerToken(token)
}

export { SESSION_COOKIE as PARTNER_SESSION_COOKIE }
