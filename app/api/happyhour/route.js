import { NextResponse } from 'next/server'

function metersToMiles(m) {
  return (m * 0.000621371).toFixed(1)
}

export async function GET(request) {
  const { searchParams } = new URL(request.url)
  const lat = searchParams.get('lat') || '44.9778'
  const lng = searchParams.get('lng') || '-93.2650'

  const apiKey = process.env.YELP_API_KEY
  if (!apiKey) {
    return NextResponse.json({
      error:
        'Yelp API key not configured.\nAdd YELP_API_KEY=your_key to .env.local\nGet a free key at yelp.com/developers',
    })
  }

  try {
    const params = new URLSearchParams({
      latitude: lat,
      longitude: lng,
      term: 'happy hour',
      categories: 'bars,restaurants',
      radius: '8000',
      limit: '20',
      sort_by: 'best_match',
    })

    const res = await fetch(`https://api.yelp.com/v3/businesses/search?${params}`, {
      headers: { Authorization: `Bearer ${apiKey}` },
      next: { revalidate: 3600 },
    })
    const data = await res.json()

    if (data.error) {
      return NextResponse.json({ error: `Yelp error: ${data.error.description}` })
    }

    const places = (data.businesses || []).map(b => ({
      name: b.name,
      rating: b.rating,
      reviewCount: b.review_count,
      address: b.location?.address1 || '',
      distance: b.distance ? `${metersToMiles(b.distance)} mi` : '',
      image: b.image_url || null,
      categories: b.categories?.map(c => c.title).join(', ') || '',
      url: b.url,
      price: b.price || '',
    }))

    return NextResponse.json({ places })
  } catch (err) {
    return NextResponse.json({ error: `Failed to fetch happy hours: ${err.message}` }, { status: 500 })
  }
}
