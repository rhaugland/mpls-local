'use client'

import { useState } from 'react'
import { BUILDINGS } from '@/data/buildings'
import { NEIGHBORHOODS } from '@/data/neighborhoods'
import NeighborhoodDropdown from '@/components/NeighborhoodDropdown'

function ScoreBar({ value, max = 100 }) {
  const pct = Math.round((value / max) * 100)
  return (
    <div className="score-bar-track">
      <div className="score-bar-fill" style={{ width: `${pct}%` }} />
    </div>
  )
}

function NeighborhoodScorePanel({ nbhd }) {
  const [open, setOpen] = useState(true)
  return (
    <div className="nbhd-score-panel">
      <button className="nbhd-score-panel-toggle" onClick={() => setOpen(o => !o)}>
        <div>
          <p className="nbhd-score-panel-name">{nbhd.name}</p>
          <p className="nbhd-score-panel-tagline">{nbhd.tagline}</p>
        </div>
        <svg
          width="14" height="14" viewBox="0 0 14 14" fill="none"
          style={{ transform: open ? 'rotate(180deg)' : 'rotate(0deg)', transition: 'transform 0.2s', flexShrink: 0, color: 'var(--text-muted)' }}
        >
          <path d="M2 5L7 9L12 5" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round"/>
        </svg>
      </button>
      {open && (
        <>
          <p className="nbhd-score-panel-desc">{nbhd.description}</p>
          <div className="nbhd-score-panel-scores">
            <div className="scores-metric">
              <div className="scores-metric-header">
                <span className="scores-metric-label">Walk Score</span>
                <span className="scores-metric-num">{nbhd.stats.walkScore}</span>
              </div>
              <ScoreBar value={nbhd.stats.walkScore} />
            </div>
            <div className="scores-metric">
              <div className="scores-metric-header">
                <span className="scores-metric-label">Transit Score</span>
                <span className="scores-metric-num">{nbhd.stats.transitScore}</span>
              </div>
              <ScoreBar value={nbhd.stats.transitScore} />
            </div>
          </div>
          <div className="nbhd-score-panel-facts">
            <div className="scores-fact">
              <span className="scores-fact-num">{nbhd.stats.buildings}</span>
              <span className="scores-fact-label">Buildings</span>
            </div>
            <div className="scores-fact-divider" />
            <div className="scores-fact">
              <span className="scores-fact-num">{nbhd.stats.medianPsf}</span>
              <span className="scores-fact-label">Median / Sq Ft</span>
            </div>
          </div>
          <div className="scores-tags">
            {nbhd.tags.map(tag => (
              <span key={tag} className="nbhd-tag">{tag}</span>
            ))}
          </div>
          <a
            href={nbhd.condoGuideUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="nbhd-score-panel-link"
          >
            View Full Neighborhood Guide →
          </a>
        </>
      )}
    </div>
  )
}

const TYPE_COLORS = {
  'High-Rise': { bg: '#EEF2FF', color: '#4F46E5' },
  'Mid-Rise':  { bg: '#F0FDF4', color: '#16A34A' },
  'Loft':      { bg: '#FFF7ED', color: '#C2410C' },
}

function BuildingCard({ b }) {
  const [flipped, setFlipped]   = useState(false)
  const [backTab, setBackTab]   = useState('listings')
  const [filter, setFilter]     = useState('For Sale')
  const typeStyle = TYPE_COLORS[b.type] || { bg: '#F3F4F6', color: '#374151' }
  const listings  = b.listings || []
  const forSale   = listings.filter(l => l.status === 'For Sale')
  const forRent   = listings.filter(l => l.status === 'For Rent')
  const visible   = filter === 'For Sale' ? forSale : forRent
  const details   = b.details || {}

  return (
    <div className={`bldg-flip-card${flipped ? ' flipped' : ''}`}>
      <div className="bldg-flip-inner">

        {/* Front */}
        <div className="bldg-flip-front" onClick={() => setFlipped(true)}>
          <div className="building-card-img" style={b.image ? { backgroundImage: `url(${b.image})` } : {}}>
            <div className="bldg-img-overlay">
              <span className="building-type-badge" style={{ background: typeStyle.bg, color: typeStyle.color }}>
                {b.type}
              </span>
              {listings.length > 0 && (
                <span className="bldg-listing-count">{listings.length} listing{listings.length !== 1 ? 's' : ''}</span>
              )}
            </div>
            <div className="flip-hint">Tap for listings</div>
          </div>
          <div className="building-card-body">
            <h3 className="building-name">{b.name}</h3>
            <p className="building-address">{b.address}</p>
            <p className="building-highlight">{b.highlight}</p>
            <div className="building-meta-row">
              <div className="building-meta-item">
                <span className="building-meta-num">{b.units}</span>
                <span className="building-meta-label">Units</span>
              </div>
              <div className="building-meta-divider" />
              <div className="building-meta-item">
                <span className="building-meta-num">{b.yearBuilt}</span>
                <span className="building-meta-label">Built</span>
              </div>
              <div className="building-meta-divider" />
              <div className="building-meta-item">
                <span className="building-meta-num building-price">{b.priceRange}</span>
                <span className="building-meta-label">Price Range</span>
              </div>
            </div>
            <div className="building-tags">
              {b.tags.map(tag => <span key={tag} className="nbhd-tag">{tag}</span>)}
            </div>
          </div>
        </div>

        {/* Back */}
        <div className="bldg-flip-back">
          <div className="bldg-flip-back-inner">

            <div className="bldg-back-header">
              <div>
                <p className="bldg-back-name">{b.name}</p>
                <p className="bldg-back-address">{b.address}</p>
              </div>
              <button className="flip-close-btn" onClick={e => { e.stopPropagation(); setFlipped(false) }}>
                <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
                  <path d="M2 2L12 12M12 2L2 12" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round"/>
                </svg>
              </button>
            </div>

            {/* Top-level tab: Listings vs Details */}
            <div className="bldg-back-tabs">
              {['listings', 'details'].map(t => (
                <button
                  key={t}
                  className={`bldg-back-tab${backTab === t ? ' active' : ''}`}
                  onClick={e => { e.stopPropagation(); setBackTab(t) }}
                >
                  {t === 'listings' ? 'Listings' : 'Details'}
                </button>
              ))}
            </div>

            {backTab === 'listings' ? (
              <>
                <div className="bldg-filter-toggle">
                  {['For Sale', 'For Rent'].map(opt => (
                    <button
                      key={opt}
                      className={`bldg-filter-btn${filter === opt ? ' active' : ''}`}
                      onClick={e => { e.stopPropagation(); setFilter(opt) }}
                    >
                      {opt}
                      {opt === 'For Sale' && forSale.length > 0 && <span className="bldg-filter-count">{forSale.length}</span>}
                      {opt === 'For Rent' && forRent.length > 0 && <span className="bldg-filter-count">{forRent.length}</span>}
                    </button>
                  ))}
                </div>
                {visible.length > 0 ? (
                  <div className="bldg-listings">
                    {visible.map((l, i) => (
                      <a
                        key={i}
                        href={l.url || b.condoGuideUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="bldg-listing-card"
                        onClick={e => e.stopPropagation()}
                      >
                        {l.image && <div className="bldg-listing-img" style={{ backgroundImage: `url(${l.image})` }} />}
                        <div className="bldg-listing-info">
                          <div className="bldg-listing-top">
                            <span className="bldg-listing-unit">{l.unit}</span>
                            <span className="bldg-listing-price">{l.price}</span>
                          </div>
                          <div className="bldg-listing-bottom">
                            <span className="bldg-listing-details">{l.beds} bd · {l.baths} ba · {l.sqft.toLocaleString()} sqft</span>
                            <span className="bldg-listing-arrow">→</span>
                          </div>
                        </div>
                      </a>
                    ))}
                  </div>
                ) : (
                  <div className="bldg-no-listings">
                    No {filter.toLowerCase()} listings right now.
                    <a href={b.condoGuideUrl} target="_blank" rel="noopener noreferrer" className="bldg-no-listings-link">
                      View building profile →
                    </a>
                  </div>
                )}
              </>
            ) : (
              <div className="bldg-details">
                {details.amenities?.length > 0 && (
                  <div className="bldg-detail-section">
                    <p className="bldg-detail-label">Amenities</p>
                    <div className="bldg-amenities-grid">
                      {details.amenities.map(a => (
                        <span key={a} className="bldg-amenity-tag">{a}</span>
                      ))}
                    </div>
                  </div>
                )}
                {details.hoa && (
                  <div className="bldg-detail-section">
                    <p className="bldg-detail-label">HOA</p>
                    <p className="bldg-detail-value">{details.hoa.fee}</p>
                    <p className="bldg-detail-sub">Includes: {details.hoa.includes.join(', ')}</p>
                  </div>
                )}
                {details.pets && (
                  <div className="bldg-detail-section">
                    <p className="bldg-detail-label">Pets</p>
                    <p className="bldg-detail-value">{details.pets}</p>
                  </div>
                )}
                {details.parking && (
                  <div className="bldg-detail-section">
                    <p className="bldg-detail-label">Parking</p>
                    <p className="bldg-detail-value">{details.parking}</p>
                  </div>
                )}
              </div>
            )}

          </div>
        </div>

      </div>
    </div>
  )
}

export default function BuildingsTab() {
  const [nbhd, setNbhd] = useState(NEIGHBORHOODS[0])

  const visible = BUILDINGS.filter(b => b.neighborhood === nbhd.id)

  return (
    <div className="buildings-tab">

      <div className="around-header">
        <div className="around-header-top">
          <p className="section-eyebrow">DRG Listings</p>
          <NeighborhoodDropdown value={nbhd} onChange={setNbhd} />
        </div>
        <h2 className="section-title">Available Buildings</h2>
      </div>

      <div className="buildings-score-wrap">
        <NeighborhoodScorePanel key={nbhd.id} nbhd={nbhd} />
      </div>

      <div className="buildings-results">
        <p className="dir-count">{visible.length} building{visible.length !== 1 ? 's' : ''} in {nbhd.name}</p>
        <div className="buildings-grid">
          {visible.map(b => <BuildingCard key={b.id} b={b} />)}
        </div>
      </div>

    </div>
  )
}
