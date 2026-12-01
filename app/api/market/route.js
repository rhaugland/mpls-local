import { NextResponse } from 'next/server'
import { MARKET_FALLBACK } from '@/data/marketStats'

const FRED = 'https://api.stlouisfed.org/fred/series/observations'

async function fredFetch(seriesId, apiKey, limit = 6) {
  const url = `${FRED}?series_id=${seriesId}&api_key=${apiKey}&sort_order=desc&limit=${limit}&file_type=json`
  const res = await fetch(url, { next: { revalidate: 86400, tags: ['market'] } })
  if (!res.ok) throw new Error(`FRED ${seriesId}: ${res.status}`)
  const data = await res.json()
  return (data.observations || []).filter(o => o.value !== '.')
}

function formatObsDate(dateStr) {
  if (!dateStr) return null
  const d = new Date(dateStr + 'T12:00:00Z')
  return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })
}

export async function GET() {
  const apiKey = process.env.FRED_API_KEY

  let mortgageRate = null
  let hpiYoy = null
  let rateAsOf = null
  let hpiAsOf = null
  let isLive = false

  if (apiKey) {
    try {
      const mortgage = await fredFetch('MORTGAGE30US', apiKey, 2)
      if (mortgage[0]) {
        mortgageRate = parseFloat(mortgage[0].value).toFixed(2) + '%'
        rateAsOf = formatObsDate(mortgage[0].date)
      }

      const hpi = await fredFetch('MSPXRSA', apiKey, 6)
      if (hpi.length >= 5) {
        const recent = parseFloat(hpi[0].value)
        const yearAgo = parseFloat(hpi[4].value)
        const pct = ((recent - yearAgo) / yearAgo) * 100
        hpiYoy = (pct >= 0 ? '+' : '') + pct.toFixed(1) + '%'
        hpiAsOf = formatObsDate(hpi[0].date)
      }

      isLive = !!(mortgageRate && hpiYoy)
    } catch {
      // fall through to static
    }
  }

  return NextResponse.json(
    {
      mortgageRate:     mortgageRate     || MARKET_FALLBACK.mortgageRate,
      hpiYoy:           hpiYoy           || MARKET_FALLBACK.hpiYoy,
      medianCondoPrice: MARKET_FALLBACK.medianCondoPrice,
      daysOnMarket:     MARKET_FALLBACK.daysOnMarket,
      rateAsOf:         rateAsOf         || MARKET_FALLBACK.asOf,
      hpiAsOf:          hpiAsOf          || MARKET_FALLBACK.asOf,
      staticAsOf:       MARKET_FALLBACK.asOf,
      isLive,
    },
    { headers: { 'Cache-Control': 's-maxage=86400, stale-while-revalidate=172800' } }
  )
}
