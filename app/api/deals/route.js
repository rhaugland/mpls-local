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
    // Run two searches in parallel — retail deals and food specials
    const searches = [
      { term: 'sales discounts specials', categories: 'shopping' },
      { term: 'daily specials', categories: 'food,restaurants' },
    ]

    const results = await Promise.all(
      searches.map(({ term, categories }) => {
        const params = new URLSearchParams({
          latitude: lat,
          longitude: lng,
          term,
          categories,
          radius: '8000',
          limit: '10',
          sort_by: 'distance',
        })
        return fetch(`https://api.yelp.com/v3/businesses/search?${params}`, {
          headers: { Authorization: `Bearer ${apiKey}` },
          next: { revalidate: 3600 },
        }).then(r => r.json())
      })
    )

    const seen = new Set()
    const deals = []

    for (const data of results) {
      for (const b of data.businesses || []) {
        if (!seen.has(b.id)) {
          seen.add(b.id)
          deals.push({
            name: b.name,
            rating: b.rating,
            reviewCount: b.review_count,
            address: b.location?.address1 || '',
            distance: b.distance ? `${metersToMiles(b.distance)} mi` : '',
            image: b.image_url || null,
            categories: b.categories?.map(c => c.title).join(', ') || '',
            url: b.url,
            price: b.price || '',
          })
        }
      }
    }

    deals.sort((a, b) => parseFloat(a.distance) - parseFloat(b.distance))

    return NextResponse.json({ deals })
  } catch (err) {
    return NextResponse.json({ error: `Failed to fetch deals: ${err.message}` }, { status: 500 })
  }
}
