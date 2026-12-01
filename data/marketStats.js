// Fallback / static stats — update monthly from Minneapolis Area REALTORS report
// Source: mplsrealtor.com/stats
// These are used when FRED_API_KEY is not set, or as supplemental downtown-specific data

export const MARKET_FALLBACK = {
  mortgageRate: '6.91%',
  hpiYoy: '+1.4%',
  medianCondoPrice: '$292K',
  daysOnMarket: '48',
  asOf: 'Nov 2025',
}
