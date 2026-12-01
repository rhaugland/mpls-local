import { NextResponse } from 'next/server'

export async function GET(request) {
  const { searchParams } = new URL(request.url)
  const query = searchParams.get('q')
  if (!query) return NextResponse.json({ url: null })

  const apiKey = process.env.PEXELS_API_KEY
  if (!apiKey) return NextResponse.json({ url: null, error: 'PEXELS_API_KEY not set' })

  try {
    const res = await fetch(
      `https://api.pexels.com/v1/search?query=${encodeURIComponent(query)}&per_page=1&orientation=landscape`,
      { headers: { Authorization: apiKey }, next: { revalidate: 86400 } }
    )
    const data = await res.json()
    const photo = data.photos?.[0]
    const url = photo?.src?.large || photo?.src?.medium || null
    return NextResponse.json({ url }, {
      headers: { 'Cache-Control': 's-maxage=86400, stale-while-revalidate=604800' },
    })
  } catch (err) {
    return NextResponse.json({ url: null, error: err.message }, { status: 500 })
  }
}
