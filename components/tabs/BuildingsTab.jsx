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

const STATUS_COLORS = {
  'For Sale': { bg: '#EEF2FF', color: '#4F46E5' },
  'For Rent': { bg: '#F0FDF4', color: '#16A34A' },
}

function BuildingCard({ b }) {
  const [flipped, setFlipped] = useState(false)
  const typeStyle = TYPE_COLORS[b.type] || { bg: '#F3F4F6', color: '#374151' }
  const listings = b.listings || []

  return (
    <div className={`bldg-flip-card${flipped ? ' flipped' : ''}`}>
      <div className="bldg-flip-inner">

        {/* Front */}
        <div className="bldg-flip-front" onClick={() => setFlipped(true)}>
          {b.image && (
            <div className="building-card-img" style={{ backgroundImage: `url(${b.image})` }}>
              <div className="bldg-img-overlay">
                <span
                  className="building-type-badge"
                  style={{ background: typeStyle.bg, color: typeStyle.color }}
                >
                  {b.type}
                </span>
                {listings.length > 0 && (
                  <span className="bldg-listing-count">{listings.length} available</span>
                )}
              </div>
              <div className="flip-hint">Tap for listings</div>
            </div>
          )}
          <div className="building-card-body">
            <div className="building-card-top">
              <div className="building-card-title-row">
                <h3 className="building-name">{b.name}</h3>
              </div>
              <p className="building-address">{b.address}</p>
            </div>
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
              <button className="flip-close-btn" onClick={() => setFlipped(false)}>
                <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
                  <path d="M2 2L12 12M12 2L2 12" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round"/>
                </svg>
              </button>
            </div>

            <p className="bldg-back-section-label">Available Units</p>

            {listings.length > 0 ? (
              <div className="bldg-listings">
                {listings.map((l, i) => {
                  const statusStyle = STATUS_COLORS[l.status] || { bg: '#F3F4F6', color: '#374151' }
                  return (
                    <div key={i} className="bldg-listing-row">
                      <div className="bldg-listing-left">
                        <span className="bldg-listing-unit">{l.unit}</span>
                        <span className="bldg-listing-details">
                          {l.beds}bd · {l.baths}ba · {l.sqft.toLocaleString()} sqft
                        </span>
                      </div>
                      <div className="bldg-listing-right">
                        <span className="bldg-listing-price">{l.price}</span>
                        <span
                          className="bldg-listing-status"
                          style={{ background: statusStyle.bg, color: statusStyle.color }}
                        >
                          {l.status}
                        </span>
                      </div>
                    </div>
                  )
                })}
              </div>
            ) : (
              <p className="bldg-no-listings">No active listings right now. Contact DRG for off-market opportunities.</p>
            )}

            <a
              href={b.condoGuideUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="building-cta"
              style={{ marginTop: 'auto' }}
            >
              View Full Building Profile →
            </a>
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
