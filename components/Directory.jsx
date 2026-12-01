'use client'

import { useState, useEffect } from 'react'
import { NEIGHBORHOODS } from '@/data/neighborhoods'

const CATEGORIES = [
  { id: 'restaurants', label: 'Restaurants' },
  { id: 'coffee', label: 'Coffee' },
  { id: 'nightlife', label: 'Nightlife' },
  { id: 'entertainment', label: 'Entertainment' },
  { id: 'shopping', label: 'Shopping' },
  { id: 'essentials', label: 'Essentials' },
]

function SkeletonCard() {
  return (
    <div className="dir-card skeleton">
      <div className="dir-card-img skeleton-img" />
      <div className="dir-card-body">
        <div className="skeleton-line wide" />
        <div className="skeleton-line narrow" />
      </div>
    </div>
  )
}

function PlaceCard({ place }) {
  return (
    <a
      href={place.url}
      target="_blank"
      rel="noopener noreferrer"
      className="dir-card"
    >
      <div className="dir-card-img-wrap">
        {place.image ? (
          <div
            className="dir-card-img"
            style={{ backgroundImage: `url(${place.image})` }}
          />
        ) : (
          <div className="dir-card-img dir-card-img-placeholder" />
        )}
        <div className="dir-card-img-badges">
          {place.isOpen === true && (
            <span className="badge-open">Open Now</span>
          )}
          {place.isOpen === false && (
            <span className="badge-closed">Closed</span>
          )}
        </div>
      </div>
      <div className="dir-card-body">
        <div className="dir-card-top">
          <span className="dir-card-name">{place.name}</span>
          {place.rating > 0 && (
            <span className="dir-card-rating">★ {place.rating.toFixed(1)}</span>
          )}
        </div>
        <div className="dir-card-meta">
          {place.category && <span>{place.category}</span>}
          {place.category && place.distance && <span className="meta-dot">·</span>}
          {place.distance && <span>{place.distance}</span>}
          {place.price && <><span className="meta-dot">·</span><span>{place.price}</span></>}
        </div>
      </div>
    </a>
  )
}

export default function Directory() {
  const [nbhd, setNbhd] = useState(NEIGHBORHOODS[0])
  const [active, setActive] = useState('restaurants')
  const [places, setPlaces] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    setLoading(true)
    setPlaces([])
    fetch(`/api/directory?category=${active}&lat=${nbhd.coords.lat}&lng=${nbhd.coords.lng}`)
      .then(r => r.json())
      .then(data => {
        setPlaces(data.places || [])
        setLoading(false)
      })
      .catch(() => setLoading(false))
  }, [active, nbhd])

  return (
    <section className="dir-section">
      <div className="dir-header">
        <p className="section-eyebrow">Explore the Neighborhood</p>
        <h2 className="section-title">What's Around You</h2>
      </div>

      {/* Neighborhood tabs */}
      <div className="nbhd-tabs-wrap">
        <div className="nbhd-tabs">
          {NEIGHBORHOODS.map(n => (
            <button
              key={n.id}
              className={`nbhd-tab${nbhd.id === n.id ? ' active' : ''}`}
              onClick={() => setNbhd(n)}
            >
              {n.name}
            </button>
          ))}
        </div>
      </div>

      {/* Category filter */}
      <div className="dir-filter-wrap">
        <div className="dir-filter">
          {CATEGORIES.map(cat => (
            <button
              key={cat.id}
              className={`dir-filter-btn${active === cat.id ? ' active' : ''}`}
              onClick={() => setActive(cat.id)}
            >
              {cat.label}
            </button>
          ))}
        </div>
      </div>

      {/* Results */}
      <div className="dir-results">
        {!loading && places.length > 0 && (
          <p className="dir-count">{places.length} places found near {nbhd.name}</p>
        )}
        <div className="dir-grid">
          {loading
            ? Array.from({ length: 6 }).map((_, i) => <SkeletonCard key={i} />)
            : places.map((place, i) => <PlaceCard key={i} place={place} />)
          }
        </div>
        {!loading && places.length === 0 && (
          <p className="dir-empty">No places found. Check your Google Places API key.</p>
        )}
      </div>
    </section>
  )
}
