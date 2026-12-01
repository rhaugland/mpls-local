import { NextResponse } from 'next/server'

export async function GET(request) {
  const { searchParams } = new URL(request.url)
  const title = searchParams.get('title')
  if (!title) return NextResponse.json({ url: null })

  try {
    const res = await fetch(
      `https://en.wikipedia.org/api/rest_v1/page/summary/${encodeURIComponent(title)}`,
      {
        headers: { 'User-Agent': 'DRG-MPLS-App/1.0 (contact@drgmpls.com)' },
        next: { revalidate: 86400 },
      }
    )
    const data = await res.json()
    const url = data.originalimage?.source || data.thumbnail?.source || null
    return NextResponse.json({ url }, {
      headers: { 'Cache-Control': 's-maxage=86400, stale-while-revalidate=604800' },
    })
  } catch (err) {
    return NextResponse.json({ url: null, error: err.message }, { status: 500 })
  }
}
