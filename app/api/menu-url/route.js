import { NextResponse } from 'next/server'

const MENU_PATHS = [
  '/menu',
  '/menus',
  '/our-menu',
  '/food-menu',
  '/food-and-drink',
  '/food',
  '/drinks',
  '/drink-menu',
  '/dining',
]

export async function GET(request) {
  const { searchParams } = new URL(request.url)
  const site = searchParams.get('site')

  if (!site) return NextResponse.json({ menuUrl: null })

  let base
  try {
    base = new URL(site).origin
  } catch {
    return NextResponse.json({ menuUrl: null })
  }

  for (const path of MENU_PATHS) {
    try {
      const res = await fetch(base + path, {
        method: 'HEAD',
        redirect: 'follow',
        signal: AbortSignal.timeout(2000),
      })
      if (res.ok) {
        return NextResponse.json(
          { menuUrl: base + path },
          { headers: { 'Cache-Control': 's-maxage=86400' } }
        )
      }
    } catch {
      // path didn't resolve, try next
    }
  }

  return NextResponse.json(
    { menuUrl: null },
    { headers: { 'Cache-Control': 's-maxage=86400' } }
  )
}
