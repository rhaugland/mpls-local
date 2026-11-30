import { NextResponse } from 'next/server'

const DOWNTOWN = { lat: 44.9778, lng: -93.265 }

const PRICE_MAP = {
  PRICE_LEVEL_FREE: 'Free',
  PRICE_LEVEL_INEXPENSIVE: '$',
  PRICE_LEVEL_MODERATE: '$$',
  PRICE_LEVEL_EXPENSIVE: '$$$',
  PRICE_LEVEL_VERY_EXPENSIVE: '$$$$',
}

const QUERIES = {
  restaurants: 'best restaurants dining downtown Minneapolis',
  coffee: 'coffee shops cafes espresso bars downtown Minneapolis',
  nightlife: 'bars cocktail lounges nightlife downtown Minneapolis',
  entertainment: 'entertainment theaters music venues attractions downtown Minneapolis',
  shopping: 'shopping boutiques retail stores downtown Minneapolis',
  essentials: 'grocery pharmacy fitness gym downtown Minneapolis',
}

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
  'places.currentOpeningHours',
].join(',')

export async function GET(request) {
  const { searchParams } = new URL(request.url)
  const category = searchParams.get('category') || 'restaurants'
  const lat = parseFloat(searchParams.get('lat') || DOWNTOWN.lat)
  const lng = parseFloat(searchParams.get('lng') || DOWNTOWN.lng)

  const apiKey = process.env.GOOGLE_PLACES_API_KEY
  if (!apiKey) {
    return NextResponse.json({ error: 'GOOGLE_PLACES_API_KEY not configured', places: [] })
  }

  const query = QUERIES[category] || QUERIES.restaurants

  try {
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
            radius: 2000.0,
          },
        },
        maxResultCount: 20,
      }),
      next: { revalidate: 3600 },
    })

    const data = await res.json()

    if (data.error) {
      return NextResponse.json({ error: data.error.message, places: [] })
    }

    const places = (data.places || []).map(p => {
      const photoName = p.photos?.[0]?.name
      const image = photoName
        ? `https://places.googleapis.com/v1/${photoName}/media?maxWidthPx=600&key=${apiKey}`
        : null

      const pLat = p.location?.latitude
      const pLng = p.location?.longitude
      const distance = pLat && pLng ? `${haversine(lat, lng, pLat, pLng)} mi` : ''

      return {
        name: p.displayName?.text || '',
        rating: p.rating || 0,
        reviewCount: p.userRatingCount || 0,
        address: p.formattedAddress?.split(',').slice(0, 2).join(',') || '',
        distance,
        image,
        category: p.primaryTypeDisplayName?.text || '',
        url: p.googleMapsUri || '',
        price: PRICE_MAP[p.priceLevel] || '',
        isOpen: p.currentOpeningHours?.openNow ?? null,
      }
    })

    // Sort by rating desc
    places.sort((a, b) => b.rating - a.rating)

    return NextResponse.json({ places }, {
      headers: { 'Cache-Control': 's-maxage=3600, stale-while-revalidate=7200' },
    })
  } catch (err) {
    return NextResponse.json({ error: err.message, places: [] }, { status: 500 })
  }
}
