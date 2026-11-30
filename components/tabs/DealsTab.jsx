'use client'

import { useState, useEffect } from 'react'
import { LoadingState, ErrorState, EmptyState } from '@/components/StateViews'

function Stars({ rating }) {
  return (
    <div className="rating">
      <span className="star">★</span>
      <span>{rating.toFixed(1)}</span>
    </div>
  )
}

export default function DealsTab({ location, locating }) {
  const [deals, setDeals] = useState([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)

  useEffect(() => {
    if (!location) return
    setLoading(true)
    setError(null)
    fetch(`/api/deals?lat=${location.lat}&lng=${location.lng}`)
      .then(r => r.json())
      .then(data => {
        if (data.error) setError(data.error)
        else setDeals(data.deals || [])
        setLoading(false)
      })
      .catch(() => { setError('Failed to fetch deals'); setLoading(false) })
  }, [location])

  if (locating || loading) return <LoadingState label="Finding deals near you..." />
  if (error) return <ErrorState message={error} />
  if (!deals.length) return (
    <EmptyState
      message="No deals found nearby."
      tip="Add GOOGLE_PLACES_API_KEY to .env.local"
    />
  )

  return (
    <div className="tab-content">
      <div className="tab-header">
        <div className="tab-title">Local Deals</div>
        <div className="tab-subtitle">{deals.length} spots with specials nearby</div>
      </div>
      <div className="card-list">
        {deals.map((deal, i) => (
          <a
            key={i}
            href={deal.url}
            target="_blank"
            rel="noopener noreferrer"
            className="h-card"
          >
            <div
              className="h-thumb"
              style={deal.image ? { backgroundImage: `url(${deal.image})` } : {}}
            />
            <div className="h-body">
              <div>
                <div className="h-name">{deal.name}</div>
                <div className="h-category">{deal.categories}</div>
              </div>
              <div className="h-footer">
                {deal.rating > 0 && <Stars rating={deal.rating} />}
                <div style={{ display: 'flex', gap: 6, alignItems: 'center' }}>
                  {deal.price && <span className="price-tag">{deal.price}</span>}
                  {deal.distance && <span className="distance-tag">{deal.distance}</span>}
                </div>
              </div>
            </div>
          </a>
        ))}
      </div>
    </div>
  )
}
