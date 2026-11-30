import { NextResponse } from 'next/server'

const PRICE_MAP = {
  PRICE_LEVEL_FREE: 'Free',
  PRICE_LEVEL_INEXPENSIVE: '$',
  PRICE_LEVEL_MODERATE: '$$',
  PRICE_LEVEL_EXPENSIVE: '$$$',
  PRICE_LEVEL_VERY_EXPENSIVE: '$$$$',
}

const FIELD_MASK = [
  'places.id',
  'places.displayName',
  'places.formattedAddress',
  'places.rating',
  'places.userRatingCount',
  'places.photos',
  'places.googleMapsUri',
  'places.priceLevel',
  'places.location',
  'places.primaryTypeDisplayName',
].join(',')

function haversine(lat1, lon1, lat2, lon2) {
  const R = 3959
  const dLat = ((lat2 - lat1) * Math.PI) / 180
  const dLon = ((lon2 - lon1) * Math.PI) / 180
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos((lat1 * Math.PI) / 180) *
      Math.cos((lat2 * Math.PI) / 180) *
      Math.sin(dLon / 2) ** 2
  return (R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a))).toFixed(1)
}

async function searchPlaces(query, lat, lng, apiKey) {
  const res = await fetch('https://places.googleapis.com/v1/places:searchText', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'X-Goog-Api-Key': apiKey,
      'X-Goog-FieldMask': FIELD_MASK,
    },
    body: JSON.stringify({
      textQuery: query,
      locationBias: {
        circle: {
          center: { latitude: lat, longitude: lng },
          radius: 8000.0,
        },
      },
      maxResultCount: 10,
    }),
    next: { revalidate: 3600 },
  })
  const data = await res.json()
  return data.places || []
}

export async function GET(request) {
  const { searchParams } = new URL(request.url)
  const lat = parseFloat(searchParams.get('lat') || '44.9778')
  const lng = parseFloat(searchParams.get('lng') || '-93.2650')

  const apiKey = process.env.GOOGLE_PLACES_API_KEY
  if (!apiKey) {
    return NextResponse.json({
      error:
        'Google Places API key not configured.\nAdd GOOGLE_PLACES_API_KEY to .env.local\nGet a free key at console.cloud.google.com',
    })
  }

  try {
    const [foodResults, shoppingResults] = await Promise.all([
      searchPlaces('lunch specials daily deals restaurants', lat, lng, apiKey),
      searchPlaces('clearance sale discount shopping', lat, lng, apiKey),
    ])

    const seen = new Set()
    const deals = []

    for (const p of [...foodResults, ...shoppingResults]) {
      if (seen.has(p.id)) continue
      seen.add(p.id)

      const photoName = p.photos?.[0]?.name
      const image = photoName
        ? `https://places.googleapis.com/v1/${photoName}/media?maxWidthPx=400&key=${apiKey}`
        : null

      const pLat = p.location?.latitude
      const pLng = p.location?.longitude
      const distance = pLat && pLng ? `${haversine(lat, lng, pLat, pLng)} mi` : ''

      deals.push({
        name: p.displayName?.text || '',
        rating: p.rating || 0,
        reviewCount: p.userRatingCount || 0,
        address: p.formattedAddress?.split(',')[0] || '',
        distance,
        image,
        categories: p.primaryTypeDisplayName?.text || '',
        url: p.googleMapsUri || '',
        price: PRICE_MAP[p.priceLevel] || '',
      })
    }

    deals.sort((a, b) => parseFloat(a.distance) - parseFloat(b.distance))

    return NextResponse.json({ deals })
  } catch (err) {
    return NextResponse.json(
      { error: `Failed to fetch deals: ${err.message}` },
      { status: 500 }
    )
  }
}
