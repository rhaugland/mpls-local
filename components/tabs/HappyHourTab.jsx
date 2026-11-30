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

export default function HappyHourTab({ location, locating }) {
  const [places, setPlaces] = useState([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)

  useEffect(() => {
    if (!location) return
    setLoading(true)
    setError(null)
    fetch(`/api/happyhour?lat=${location.lat}&lng=${location.lng}`)
      .then(r => r.json())
      .then(data => {
        if (data.error) setError(data.error)
        else setPlaces(data.places || [])
        setLoading(false)
      })
      .catch(() => { setError('Failed to fetch happy hours'); setLoading(false) })
  }, [location])

  if (locating || loading) return <LoadingState label="Finding happy hours near you..." />
  if (error) return <ErrorState message={error} />
  if (!places.length) return (
    <EmptyState
      message="No happy hours found nearby."
      tip="Add GOOGLE_PLACES_API_KEY to .env.local"
    />
  )

  return (
    <div className="tab-content">
      <div className="tab-header">
        <div className="tab-title">Happy Hour</div>
        <div className="tab-subtitle">{places.length} spots near you</div>
      </div>
      <div className="card-list">
        {places.map((place, i) => (
          <a
            key={i}
            href={place.url}
            target="_blank"
            rel="noopener noreferrer"
            className="h-card"
          >
            <div
              className="h-thumb"
              style={place.image ? { backgroundImage: `url(${place.image})` } : {}}
            />
            <div className="h-body">
              <div>
                <div className="h-name">{place.name}</div>
                <div className="h-category">{place.categories}</div>
              </div>
              <div className="h-footer">
                {place.rating > 0 && <Stars rating={place.rating} />}
                <div style={{ display: 'flex', gap: 6, alignItems: 'center' }}>
                  {place.price && <span className="price-tag">{place.price}</span>}
                  {place.distance && <span className="distance-tag">{place.distance}</span>}
                </div>
              </div>
            </div>
          </a>
        ))}
      </div>
    </div>
  )
}
