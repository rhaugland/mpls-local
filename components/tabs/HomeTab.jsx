'use client'

import { useState, useEffect } from 'react'

function getExplanations(market) {
  if (!market) return {}

  const rateNum = parseFloat(market.mortgageRate)
  const monthlyPayment = isNaN(rateNum) ? null : Math.round(
    300000 * (rateNum / 100 / 12) *
    Math.pow(1 + rateNum / 100 / 12, 360) /
    (Math.pow(1 + rateNum / 100 / 12, 360) - 1)
  )

  const hpiNum = parseFloat(market.hpiYoy)
  const domNum = parseInt(market.daysOnMarket)

  return {
    mortgageRate: monthlyPayment
      ? `On a $300K loan that's about $${monthlyPayment.toLocaleString()}/mo in principal and interest — before taxes and insurance. Rates are still well above the 2021 lows.`
      : `Rates are elevated compared to recent years. Factor this into your monthly budget before you fall in love with a building.`,

    hpiYoy: hpiNum >= 0
      ? `Minneapolis home values are up ${market.hpiYoy} year-over-year. The market is stable — not a bubble, not a crash. A good time to buy without feeling like you're chasing prices.`
      : `Minneapolis home values are down ${Math.abs(hpiNum).toFixed(1)}% from last year. That means buyers have more leverage than they've had in years.`,

    medianCondoPrice: `Half of downtown condos sold for less than this, half for more. It's your best starting benchmark — if your budget is near here, you have real options.`,

    daysOnMarket: domNum > 40
      ? `Condos are sitting on the market longer than the 2021 peak. That's your leverage — you have time to compare buildings, negotiate price, and ask for concessions.`
      : `The market is moving quickly right now. When you find the right building, be ready to move — competitive offers are still happening.`,
  }
}

const STAT_DEFS = [
  { key: 'mortgageRate',     label: '30-Year Mortgage Rate', dateKey: 'rateAsOf',    live: true  },
  { key: 'hpiYoy',           label: 'Minneapolis HPI YoY',   dateKey: 'hpiAsOf',     live: true  },
  { key: 'medianCondoPrice', label: 'Median Downtown Condo', dateKey: 'staticAsOf',  live: false },
  { key: 'daysOnMarket',     label: 'Avg Days on Market',    dateKey: 'staticAsOf',  live: false },
]

function SkeletonCard() {
  return (
    <div className="stat-card skeleton-card">
      <div className="stat-card-num-skeleton" />
      <div className="stat-card-label-skeleton" />
      <div className="stat-card-desc-skeleton" />
      <div className="stat-card-desc-skeleton short" />
    </div>
  )
}

export default function HomeTab() {
  const [market, setMarket] = useState(null)

  useEffect(() => {
    fetch('/api/market')
      .then(r => r.json())
      .then(setMarket)
      .catch(() => {})
  }, [])

  const explanations = getExplanations(market)

  return (
    <div className="home-tab">

      <div className="home-pulse-header">
        <p className="home-eyebrow">Downtown Minneapolis</p>
        <h1 className="home-headline">Market Pulse.</h1>
        <div className="home-pulse-meta">
          <span className="home-refresh-badge">
            <span className="market-live-dot" />
            Refreshed the 1st of every month
          </span>
        </div>
      </div>

      <div className="stat-cards">
        {!market
          ? STAT_DEFS.map((_, i) => <SkeletonCard key={i} />)
          : STAT_DEFS.map(def => (
              <div key={def.key} className="stat-card">
                <div className="stat-card-top">
                  <span className="stat-card-num">{market[def.key]}</span>
                </div>
                <p className="stat-card-label">{def.label}</p>
                <p className="stat-card-desc">{explanations[def.key]}</p>
                <p className="stat-card-asof">
                  {def.live && market.isLive ? 'Live · ' : ''}
                  as of {market[def.dateKey]}
                </p>
              </div>
            ))
        }
      </div>

      {market && (
        <p className="home-data-source">
          Rate & HPI via FRED · Condo stats via Minneapolis Area REALTORS
        </p>
      )}

    </div>
  )
}
