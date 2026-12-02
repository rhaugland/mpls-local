import { NextResponse } from 'next/server'

const DASHBOARD_EMAIL    = 'joe@drg.com'
const DASHBOARD_PASSWORD = 'onetapmsp'
const SESSION_TOKEN      = 'drg_dash_a7f3k9x2'

export async function POST(request) {
  const { email, password } = await request.json()

  if (email !== DASHBOARD_EMAIL || password !== DASHBOARD_PASSWORD) {
    return NextResponse.json({ ok: false, error: 'Invalid credentials' }, { status: 401 })
  }

  const res = NextResponse.json({ ok: true })
  res.cookies.set('ds', SESSION_TOKEN, {
    httpOnly: true,
    sameSite: 'strict',
    path: '/',
    maxAge: 60 * 60 * 24 * 7, // 7 days
  })
  return res
}

export async function DELETE() {
  const res = NextResponse.json({ ok: true })
  res.cookies.set('ds', '', { httpOnly: true, maxAge: 0, path: '/' })
  return res
}

export function validateSession(request) {
  return request.cookies.get('ds')?.value === SESSION_TOKEN
}
