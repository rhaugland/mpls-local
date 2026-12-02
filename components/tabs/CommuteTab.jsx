'use client'

import { useState } from 'react'

function haversineKm(lat1, lng1, lat2, lng2) {
  const R = 6371
  const dLat = (lat2 - lat1) * Math.PI / 180
  const dLng = (lng2 - lng1) * Math.PI / 180
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) * Math.sin(dLng / 2) ** 2
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a))
}

function minsLabel(mins) {
  if (mins < 1) return '< 1 min'
  if (mins < 60) return `${mins} min`
  return `${Math.floor(mins / 60)}h ${mins % 60}m`
}

const MODES = [
  {
    id: 'walk',
    label: 'Walk',
    kmPerHour: 5,
    extra: 0,
    icon: (
      <svg width="20" height="20" viewBox="0 0 20 20" fill="none">
        <circle cx="10" cy="4" r="1.5" stroke="currentColor" strokeWidth="1.4"/>
        <path d="M7 8.5L9.5 7l1.5 2.5L13 12" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round"/>
        <path d="M9 10l-2 4" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round"/>
        <path d="M11.5 9.5l2 4.5" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round"/>
      </svg>
    ),
  },
  {
    id: 'bike',
    label: 'Bike',
    kmPerHour: 16,
    extra: 0,
    icon: (
      <svg width="20" height="20" viewBox="0 0 20 20" fill="none">
        <circle cx="5" cy="13" r="2.5" stroke="currentColor" strokeWidth="1.4"/>
        <circle cx="15" cy="13" r="2.5" stroke="currentColor" strokeWidth="1.4"/>
        <path d="M5 13l4-6h3l3 6" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round"/>
        <path d="M12 7h2" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round"/>
      </svg>
    ),
  },
  {
    id: 'transit',
    label: 'Transit',
    kmPerHour: 22,
    extra: 6,
    icon: (
      <svg width="20" height="20" viewBox="0 0 20 20" fill="none">
        <rect x="4" y="3" width="12" height="11" rx="2" stroke="currentColor" strokeWidth="1.4"/>
        <path d="M4 9h12" stroke="currentColor" strokeWidth="1.2"/>
        <circle cx="7.5" cy="12" r="1" fill="currentColor"/>
        <circle cx="12.5" cy="12" r="1" fill="currentColor"/>
        <path d="M7 17l1.5-3M13 17l-1.5-3" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round"/>
      </svg>
    ),
  },
  {
    id: 'drive',
    label: 'Drive',
    kmPerHour: 24,
    extra: 0,
    icon: (
      <svg width="20" height="20" viewBox="0 0 20 20" fill="none">
        <path d="M3 12l2-4h10l2 4" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round"/>
        <rect x="2" y="12" width="16" height="4" rx="1.5" stroke="currentColor" strokeWidth="1.4"/>
        <circle cx="6" cy="16" r="1.2" fill="currentColor"/>
        <circle cx="14" cy="16" r="1.2" fill="currentColor"/>
      </svg>
    ),
  },
]

export default function CommuteTab({ nbhd }) {
  const [address, setAddress] = useState('')
  const [loading, setLoading] = useState(false)
  const [result,  setResult]  = useState(null)
  const [error,   setError]   = useState('')

  async function handleCalc() {
    if (!address.trim()) return
    setLoading(true)
    setError('')
    setResult(null)
    try {
      const q = encodeURIComponent(`${address.trim()}, Minneapolis, MN, USA`)
      const res = await fetch(
        `https://nominatim.openstreetmap.org/search?q=${q}&format=json&limit=1`,
        { headers: { 'User-Agent': 'DRG-Downtown-Directory/1.0 (contact@drg.com)' } }
      )
      const data = await res.json()
      if (!data?.length) {
        setError('Address not found — try adding a street number or landmark.')
        setLoading(false)
        return
      }
      const dest  = { lat: +data[0].lat, lng: +data[0].lon }
      const km    = haversineKm(nbhd.coords.lat, nbhd.coords.lng, dest.lat, dest.lng)
      const miles = km * 0.621371
      const place = data[0].display_name.split(',').slice(0, 2).join(',').trim()
      setResult({ km, miles, place })
    } catch {
      setError('Could not calculate — check your connection and try again.')
    }
    setLoading(false)
  }

  return (
    <div className="commute-tab">

      <div className="around-header">
        <p className="section-eyebrow">{nbhd.name}</p>
        <h2 className="section-title">Commute Calculator</h2>
      </div>

      <div className="commute-body">
        <p className="commute-desc">
          Enter your workplace or destination to estimate travel time from {nbhd.name}.
        </p>

        <div className="commute-input-row">
          <input
            type="text"
            className="commute-input"
            placeholder="e.g. 100 Washington Ave S"
            value={address}
            onChange={e => setAddress(e.target.value)}
            onKeyDown={e => e.key === 'Enter' && !loading && handleCalc()}
          />
          <button
            className="commute-calc-btn"
            onClick={handleCalc}
            disabled={!address.trim() || loading}
          >
            {loading ? (
              <svg width="16" height="16" viewBox="0 0 16 16" fill="none" className="spin">
                <circle cx="8" cy="8" r="6" stroke="currentColor" strokeWidth="1.8" strokeDasharray="20 18" strokeLinecap="round"/>
              </svg>
            ) : 'Go'}
          </button>
        </div>

        {error && <p className="commute-error">{error}</p>}

        {result && (
          <div className="commute-results">
            <div className="commute-destination">
              <svg width="12" height="12" viewBox="0 0 12 12" fill="none">
                <circle cx="6" cy="5" r="2" stroke="currentColor" strokeWidth="1.3"/>
                <path d="M6 1C3.79 1 2 2.79 2 5c0 3.25 4 7 4 7s4-3.75 4-7c0-2.21-1.79-4-4-4z" stroke="currentColor" strokeWidth="1.3" strokeLinejoin="round"/>
              </svg>
              <span>{result.place}</span>
            </div>
            <p className="commute-dist">{result.miles.toFixed(1)} mi · {result.km.toFixed(1)} km from {nbhd.name}</p>

            <div className="commute-modes-grid">
              {MODES.map(({ id, label, icon, kmPerHour, extra }) => {
                const mins = Math.round(result.km / kmPerHour * 60) + extra
                return (
                  <div key={id} className="commute-mode-card">
                    <div className="commute-mode-icon">{icon}</div>
                    <span className="commute-mode-time">{minsLabel(mins)}</span>
                    <span className="commute-mode-label">{label}</span>
                  </div>
                )
              })}
            </div>

            <p className="commute-note">
              Estimates based on straight-line distance. Actual times vary with traffic and route.
            </p>
          </div>
        )}
      </div>
    </div>
  )
}
