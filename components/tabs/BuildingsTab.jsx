'use client'

import { useState } from 'react'
import { BUILDINGS } from '@/data/buildings'
import { NEIGHBORHOODS } from '@/data/neighborhoods'

const FILTERS = [
  { id: 'all', label: 'All' },
  ...NEIGHBORHOODS.map(n => ({ id: n.id, label: n.name })),
]

const TYPE_COLORS = {
  'High-Rise': { bg: '#EEF2FF', color: '#4F46E5' },
  'Mid-Rise':  { bg: '#F0FDF4', color: '#16A34A' },
  'Loft':      { bg: '#FFF7ED', color: '#C2410C' },
}

export default function BuildingsTab() {
  const [filter, setFilter] = useState('all')

  const visible = filter === 'all'
    ? BUILDINGS
    : BUILDINGS.filter(b => b.neighborhood === filter)

  const nbhdName = id => NEIGHBORHOODS.find(n => n.id === id)?.name || id

  return (
    <div className="buildings-tab">

      <div className="tab-section-header">
        <p className="section-eyebrow">DRG Listings</p>
        <h2 className="section-title">Available Buildings</h2>
      </div>

      {/* Filter */}
      <div className="dir-filter-wrap">
        <div className="dir-filter">
          {FILTERS.map(f => (
            <button
              key={f.id}
              className={`dir-filter-btn${filter === f.id ? ' active' : ''}`}
              onClick={() => setFilter(f.id)}
            >
              {f.label}
            </button>
          ))}
        </div>
      </div>

      {/* Count */}
      <div className="buildings-results">
        <p className="dir-count">{visible.length} building{visible.length !== 1 ? 's' : ''}</p>

        <div className="buildings-grid">
          {visible.map(b => {
            const typeStyle = TYPE_COLORS[b.type] || { bg: '#F3F4F6', color: '#374151' }
            return (
              <div key={b.id} className="building-card">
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
                  <p className="building-address">{b.address} · {nbhdName(b.neighborhood)}</p>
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
            )
          })}
        </div>
      </div>

    </div>
  )
}
