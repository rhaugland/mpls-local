import { NextResponse } from 'next/server'

export async function GET(request) {
  const { searchParams } = new URL(request.url)
  const lat = searchParams.get('lat') || '44.9778'
  const lng = searchParams.get('lng') || '-93.2650'

  const apiKey = process.env.TICKETMASTER_API_KEY
  if (!apiKey) {
    return NextResponse.json({
      error: 'Ticketmaster API key not configured.\nAdd TICKETMASTER_API_KEY=your_key to .env.local\nGet a free key at developer.ticketmaster.com',
    })
  }

  try {
    const params = new URLSearchParams({
      apikey: apiKey,
      latlong: `${lat},${lng}`,
      radius: '25',
      unit: 'miles',
      size: '20',
      sort: 'date,asc',
      countryCode: 'US',
    })

    const res = await fetch(
      `https://app.ticketmaster.com/discovery/v2/events.json?${params}`,
      { next: { revalidate: 3600 } }
    )
    const data = await res.json()

    const events = (data._embedded?.events || []).map(e => {
      const startDate = e.dates?.start?.localDate
      const formatted = startDate
        ? new Date(startDate + 'T00:00:00').toLocaleDateString('en-US', {
            weekday: 'short',
            month: 'short',
            day: 'numeric',
          })
        : 'TBD'

      const rawTime = e.dates?.start?.localTime
      const time = rawTime
        ? new Date(`1970-01-01T${rawTime}`).toLocaleTimeString('en-US', {
            hour: 'numeric',
            minute: '2-digit',
          })
        : ''

      const minPrice = e.priceRanges?.[0]?.min
      const image =
        e.images?.find(img => img.ratio === '16_9' && img.width >= 640)?.url ||
        e.images?.[0]?.url ||
        null

      return {
        name: e.name,
        date: formatted,
        time,
        venue: e._embedded?.venues?.[0]?.name || '',
        category: e.classifications?.[0]?.segment?.name || '',
        image,
        price: minPrice != null ? `From $${Math.round(minPrice)}` : null,
        url: e.url,
      }
    })

    return NextResponse.json({ events })
  } catch (err) {
    return NextResponse.json({ error: `Failed to fetch events: ${err.message}` }, { status: 500 })
  }
}
