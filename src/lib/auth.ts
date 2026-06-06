import { cookies } from 'next/headers'

const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD || 'admin123'
const SESSION_COOKIE = 'admin_session'

export async function checkAuth() {
  const cookieStore = await cookies()
  const session = cookieStore.get(SESSION_COOKIE)
  return session?.value === 'authenticated'
}

export function validatePassword(password: string) {
  return password === ADMIN_PASSWORD
}

export { SESSION_COOKIE }
