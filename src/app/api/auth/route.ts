import { cookies } from 'next/headers'
import { NextResponse } from 'next/server'
import { validatePassword, signAdminToken, SESSION_COOKIE } from '@/lib/auth'

export async function POST(request: Request) {
  const { password } = await request.json()
  if (!validatePassword(password)) {
    return NextResponse.json({ error: 'wrong password' }, { status: 401 })
  }
  const token = signAdminToken()
  const cookieStore = await cookies()
  cookieStore.set(SESSION_COOKIE, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    maxAge: 60 * 60 * 24,
    path: '/',
  })
  return NextResponse.json({ success: true })
}

export async function DELETE() {
  const cookieStore = await cookies()
  cookieStore.delete(SESSION_COOKIE)
  return NextResponse.json({ success: true })
}
