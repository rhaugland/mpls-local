'use client'

import { useState, useEffect } from 'react'
import { NEIGHBORHOODS } from '@/data/neighborhoods'
import { DRG_COMMENTS, DRG_AGENTS } from '@/data/drgComments'
import NeighborhoodDropdown from '@/components/NeighborhoodDropdown'

const DEFAULT_AGENT = {
  name: 'DRG Team',
  title: 'Downtown Resource Group',
  initials: 'DRG',
  color: '#E5512A',
}

const DEFAULT_COMMENT_TEXT =
  "We haven't added a team note for this spot yet — but if it's showing up here, it's worth checking out. Ask your DRG agent for a personal take before you visit."

const CATEGORIES = [
  { id: 'restaurants',   label: 'Restaurants'   },
  { id: 'coffee',        label: 'Coffee'         },
  { id: 'nightlife',     label: 'Nightlife'      },
  { id: 'entertainment', label: 'Entertainment'  },
  { id: 'shopping',      label: 'Shopping'       },
  { id: 'essentials',    label: 'Essentials'     },
]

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

function SkeletonCard() {
  return (
    <div className="flip-card">
      <div className="flip-card-inner">
        <div className="flip-card-front dir-card skeleton">
          <div className="dir-card-img skeleton-img" />
          <div className="dir-card-body">
            <div className="skeleton-line wide" />
            <div className="skeleton-line narrow" />
          </div>
        </div>
      </div>
    </div>
  )
}

function PlaceCard({ place }) {
  const [flipped, setFlipped] = useState(false)
  const [menuUrl, setMenuUrl] = useState(null)
  const [menuLoading, setMenuLoading] = useState(false)

  const comment = DRG_COMMENTS[place.name.toLowerCase()] || null
  const agent = comment ? (DRG_AGENTS[comment.agent] || DEFAULT_AGENT) : DEFAULT_AGENT
  const commentText = comment?.text || DEFAULT_COMMENT_TEXT

  function handleFlip() {
    setFlipped(true)
    // If we have a curated menuUrl, use it immediately
    if (comment?.menuUrl) {
      setMenuUrl(comment.menuUrl)
      return
    }
    // Otherwise try to discover the menu page
    if (place.website && menuUrl === null && !menuLoading) {
      setMenuLoading(true)
      fetch(`/api/menu-url?site=${encodeURIComponent(place.website)}`)
        .then(r => r.json())
        .then(data => setMenuUrl(data.menuUrl || place.website))
        .catch(() => setMenuUrl(place.website))
        .finally(() => setMenuLoading(false))
    }
  }

  function directionsUrl() {
    if (!place.lat || !place.lng) return place.url
    const dest = `${place.lat},${place.lng}`
    const isIOS = typeof navigator !== 'undefined' && /iPhone|iPad|iPod/.test(navigator.userAgent)
    return isIOS
      ? `maps://maps.apple.com/?daddr=${dest}`
      : `https://www.google.com/maps/dir/?api=1&destination=${dest}`
  }

  return (
    <div className={`flip-card${flipped ? ' flipped' : ''}`}>
      <div className="flip-card-inner">

        {/* Front */}
        <div className="flip-card-front dir-card" onClick={handleFlip}>
          <div className="dir-card-img-wrap">
            {place.image ? (
              <div className="dir-card-img" style={{ backgroundImage: `url(${place.image})` }} />
            ) : (
              <div className="dir-card-img dir-card-img-placeholder" />
            )}
            <div className="dir-card-img-badges">
              {place.isOpen === true  && <span className="badge-open">Open Now</span>}
              {place.isOpen === false && <span className="badge-closed">Closed</span>}
            </div>
            <div className="flip-hint">Tap for details</div>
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
        </div>

        {/* Back */}
        <div className="flip-card-back">
          <div className="flip-back-inner">

            <div className="flip-back-header">
              <div>
                <p className="flip-back-name">{place.name}</p>
                <p className="flip-back-meta">
                  {[place.category, place.distance, place.price].filter(Boolean).join(' · ')}
                </p>
              </div>
              <button className="flip-close-btn" onClick={() => setFlipped(false)}>
                <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
                  <path d="M2 2L12 12M12 2L2 12" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round"/>
                </svg>
              </button>
            </div>

            <div className="flip-actions">
              {(menuUrl || place.website) && (
                <a
                  href={menuUrl || place.website}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={`flip-action-btn${menuLoading ? ' loading' : ''}`}
                >
                  <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
                    <rect x="1" y="3" width="12" height="9" rx="1.5" stroke="currentColor" strokeWidth="1.4"/>
                    <path d="M1 6h12" stroke="currentColor" strokeWidth="1.4"/>
                    <path d="M5 3V2M9 3V2" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round"/>
                  </svg>
                  {menuLoading ? 'Finding menu...' : 'View Menu'}
                </a>
              )}
              <a
                href={directionsUrl()}
                target="_blank"
                rel="noopener noreferrer"
                className="flip-action-btn primary"
              >
                <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
                  <circle cx="7" cy="5.5" r="2" stroke="currentColor" strokeWidth="1.4"/>
                  <path d="M7 2C4.79 2 3 3.79 3 5.5C3 8.5 7 12 7 12C7 12 11 8.5 11 5.5C11 3.79 9.21 2 7 2Z" stroke="currentColor" strokeWidth="1.4" strokeLinejoin="round"/>
                </svg>
                Directions
              </a>
            </div>

            <div className="drg-says">
              <p className="drg-says-label">
                <svg width="12" height="12" viewBox="0 0 12 12" fill="none">
                  <rect x="1" y="1" width="7" height="6" rx="1" stroke="currentColor" strokeWidth="1.2"/>
                  <path d="M3 10L5 8H8C9.1 8 10 7.1 10 6V3" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round"/>
                </svg>
                {agent.name} says
              </p>
              <p className="drg-says-text">"{commentText}"</p>
              <div className="drg-agent">
                <div
                  className="drg-agent-avatar"
                  style={{ background: agent.color }}
                >
                  {agent.initials}
                </div>
                <div className="drg-agent-info">
                  <span className="drg-agent-name">{agent.name}</span>
                  <span className="drg-agent-title">{agent.title}</span>
                </div>
              </div>
            </div>

          </div>
        </div>

      </div>
    </div>
  )
}

export default function AroundTab() {
  const [nbhd, setNbhd]         = useState(NEIGHBORHOODS[0])
  const [category, setCategory] = useState('restaurants')
  const [places, setPlaces]     = useState([])
  const [loading, setLoading]   = useState(true)

  useEffect(() => {
    setLoading(true)
    setPlaces([])
    fetch(`/api/directory?category=${category}&lat=${nbhd.coords.lat}&lng=${nbhd.coords.lng}`)
      .then(r => r.json())
      .then(data => {
        setPlaces(data.places || [])
        setLoading(false)
      })
      .catch(() => setLoading(false))
  }, [category, nbhd])

  return (
    <div className="around-tab">

      <div className="around-header">
        <div className="around-header-top">
          <p className="section-eyebrow">Explore</p>
          <NeighborhoodDropdown value={nbhd} onChange={setNbhd} />
        </div>
        <h2 className="section-title">What's Around</h2>
      </div>

      <div className="around-score-wrap">
        <NeighborhoodScorePanel key={nbhd.id} nbhd={nbhd} />
      </div>

      <div className="cat-strip-wrap">
        <div className="cat-strip">
          {CATEGORIES.map(cat => (
            <button
              key={cat.id}
              className={`cat-tab${category === cat.id ? ' active' : ''}`}
              onClick={() => setCategory(cat.id)}
            >
              {cat.label}
            </button>
          ))}
        </div>
      </div>

      <div className="dir-results">
        {!loading && places.length > 0 && (
          <p className="dir-count">{places.length} places in {nbhd.name}</p>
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

    </div>
  )
}
