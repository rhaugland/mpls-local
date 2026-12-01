'use client'

function ScoreBar({ value, max = 100 }) {
  const pct = Math.round((value / max) * 100)
  return (
    <div className="score-bar-track">
      <div className="score-bar-fill" style={{ width: `${pct}%` }} />
    </div>
  )
}

export default function VibeTab({ nbhd }) {
  return (
    <div className="vibe-tab">

      <div className="vibe-hero">
        <p className="section-eyebrow">Neighborhood</p>
        <h2 className="vibe-hero-name">{nbhd.name}</h2>
        <p className="vibe-hero-tagline">{nbhd.tagline}</p>
      </div>

      <div className="vibe-body">

        <p className="vibe-desc">{nbhd.description}</p>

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
