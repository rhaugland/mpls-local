import { NEIGHBORHOODS } from '@/data/neighborhoods'

function ScoreBar({ value, max = 100 }) {
  const pct = Math.round((value / max) * 100)
  return (
    <div className="score-bar-track">
      <div className="score-bar-fill" style={{ width: `${pct}%` }} />
    </div>
  )
}

export default function ScoresTab() {
  return (
    <div className="scores-tab">
      <div className="tab-section-header">
        <p className="section-eyebrow">Compare</p>
        <h2 className="section-title">Neighborhood Scores</h2>
      </div>

      <div className="scores-grid">
        {NEIGHBORHOODS.map(n => (
          <div key={n.id} className="scores-card">

            <div className="scores-card-top">
              <div>
                <h3 className="scores-card-name">{n.name}</h3>
                <p className="scores-card-tagline">{n.tagline}</p>
              </div>
              <a
                href={n.condoGuideUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="scores-card-link"
              >
                View →
              </a>
            </div>

            <p className="scores-card-desc">{n.description}</p>

            <div className="scores-metrics">
              <div className="scores-metric">
                <div className="scores-metric-header">
                  <span className="scores-metric-label">Walk Score</span>
                  <span className="scores-metric-num">{n.stats.walkScore}</span>
                </div>
                <ScoreBar value={n.stats.walkScore} />
              </div>
              <div className="scores-metric">
                <div className="scores-metric-header">
                  <span className="scores-metric-label">Transit Score</span>
                  <span className="scores-metric-num">{n.stats.transitScore}</span>
                </div>
                <ScoreBar value={n.stats.transitScore} />
              </div>
            </div>

            <div className="scores-facts">
              <div className="scores-fact">
                <span className="scores-fact-num">{n.stats.buildings}</span>
                <span className="scores-fact-label">Buildings</span>
              </div>
              <div className="scores-fact-divider" />
              <div className="scores-fact">
                <span className="scores-fact-num">{n.stats.medianPsf}</span>
                <span className="scores-fact-label">Median / Sq Ft</span>
              </div>
            </div>

            <div className="scores-tags">
              {n.tags.map(tag => (
                <span key={tag} className="nbhd-tag">{tag}</span>
              ))}
            </div>

          </div>
        ))}
      </div>
    </div>
  )
}
