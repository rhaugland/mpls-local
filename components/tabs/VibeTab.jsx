'use client'

function haversineKm(lat1, lng1, lat2, lng2) {
  const R = 6371
  const dLat = (lat2 - lat1) * Math.PI / 180
  const dLng = (lng2 - lng1) * Math.PI / 180
  const a = Math.sin(dLat/2)**2 + Math.cos(lat1*Math.PI/180)*Math.cos(lat2*Math.PI/180)*Math.sin(dLng/2)**2
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a))
}

function ScoreBar({ value, max = 100 }) {
  const pct = Math.round((value / max) * 100)
  return (
    <div className="score-bar-track">
      <div className="score-bar-fill" style={{ width: `${pct}%` }} />
    </div>
  )
}

export default function VibeTab({ nbhd, locations = [] }) {
  return (
    <div className="vibe-tab">

      <div className="vibe-hero">
        <p className="section-eyebrow">Neighborhood</p>
        <h2 className="vibe-hero-name">{nbhd.name}</h2>
        <p className="vibe-hero-tagline">{nbhd.tagline}</p>
      </div>

      <div className="vibe-body">

        <p className="vibe-desc">{nbhd.description}</p>

        {locations.length > 0 && (
          <div className="vibe-locations-block">
            {locations.map(loc => {
              const km    = haversineKm(loc.lat, loc.lng, nbhd.coords.lat, nbhd.coords.lng)
              const miles = (km * 0.621371).toFixed(1)
              const driveMins = Math.max(1, Math.round(km / 20 * 60))
              return (
                <div key={loc.id} className="vibe-loc-chip">
                  <div className="vibe-loc-dot" style={{ background: loc.color }} />
                  <span className="vibe-loc-name">{loc.name}</span>
                  <span className="vibe-loc-dist">{miles} mi · ~{driveMins} min</span>
                </div>
              )
            })}
          </div>
        )}

        <div className="vibe-scores-block">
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

        <div className="vibe-facts">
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

        {nbhd.rent && (
          <div className="vibe-rent-block">
            <p className="vibe-section-label">Typical Rent</p>
            <div className="vibe-rent-grid">
              <div className="vibe-rent-item">
                <span className="vibe-rent-type">Studio</span>
                <span className="vibe-rent-range">{nbhd.rent.studio}</span>
              </div>
              <div className="vibe-rent-item">
                <span className="vibe-rent-type">1 Bed</span>
                <span className="vibe-rent-range">{nbhd.rent.oneBed}</span>
              </div>
              <div className="vibe-rent-item">
                <span className="vibe-rent-type">2 Bed</span>
                <span className="vibe-rent-range">{nbhd.rent.twoBed}</span>
              </div>
            </div>
          </div>
        )}

        {nbhd.cost && (
          <div className="vibe-cost-block">
            <p className="vibe-section-label">Monthly Cost Snapshot</p>
            <div className="vibe-cost-grid">
              {[
                { label: 'Groceries',    value: nbhd.cost.groceries },
                { label: 'Dining out',   value: nbhd.cost.dining },
                { label: 'Parking',      value: nbhd.cost.parking },
                { label: 'Utilities',    value: nbhd.cost.utilities },
                { label: 'Transit pass', value: nbhd.cost.transit },
              ].map(({ label, value }) => (
                <div key={label} className="vibe-cost-item">
                  <span className="vibe-cost-label">{label}</span>
                  <span className="vibe-cost-value">{value}</span>
                </div>
              ))}
            </div>
          </div>
        )}

        <a
          href={nbhd.condoGuideUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="vibe-cta"
        >
          View Full Neighborhood Guide →
        </a>

      </div>
    </div>
  )
}
