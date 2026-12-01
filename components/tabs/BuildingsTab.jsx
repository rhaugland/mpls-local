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
  const [open, setOpen] = useState(false)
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
          {visible.map(b => {
            const typeStyle = TYPE_COLORS[b.type] || { bg: '#F3F4F6', color: '#374151' }
            return (
              <div key={b.id} className="building-card">
                {b.image && (
                  <div
                    className="building-card-img"
                    style={{ backgroundImage: `url(${b.image})` }}
                  />
                )}
                <div className="building-card-body">
                  <div className="building-card-top">
                    <div className="building-card-title-row">
                      <h3 className="building-name">{b.name}</h3>
                      <span
                        className="building-type-badge"
                        style={{ background: typeStyle.bg, color: typeStyle.color }}
                      >
                        {b.type}
                      </span>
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

                  <div className="building-tags">
                    {b.tags.map(tag => (
                      <span key={tag} className="nbhd-tag">{tag}</span>
                    ))}
                  </div>

                  <a
                    href={b.condoGuideUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="building-cta"
                  >
                    View in Condo Guide →
                  </a>
                </div>
              </div>
            )
          })}
        </div>
      </div>

    </div>
  )
}
