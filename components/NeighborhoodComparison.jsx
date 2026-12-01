import { NEIGHBORHOODS } from '@/data/neighborhoods'

export default function NeighborhoodComparison() {
  return (
    <section className="nbhd-compare-section">
      <div className="nbhd-compare-header">
        <p className="section-eyebrow">Find Your Fit</p>
        <h2 className="section-title">Minneapolis Neighborhoods</h2>
      </div>

      <div className="nbhd-compare-grid">
        {NEIGHBORHOODS.map(n => (
          <div key={n.id} className="nbhd-compare-card">
            <div className="nbhd-compare-card-top">
              <h3 className="nbhd-compare-name">{n.name}</h3>
              <p className="nbhd-compare-tagline">{n.tagline}</p>
            </div>

            <div className="nbhd-compare-card-body">
              <p className="nbhd-compare-desc">{n.description}</p>

              <div className="nbhd-compare-stats">
                <div className="nbhd-compare-stat">
                  <span className="nbhd-compare-stat-num">{n.stats.walkScore}</span>
                  <span className="nbhd-compare-stat-label">Walk Score</span>
                </div>
                <div className="nbhd-compare-stat-divider" />
                <div className="nbhd-compare-stat">
                  <span className="nbhd-compare-stat-num">{n.stats.transitScore}</span>
                  <span className="nbhd-compare-stat-label">Transit</span>
                </div>
                <div className="nbhd-compare-stat-divider" />
                <div className="nbhd-compare-stat">
                  <span className="nbhd-compare-stat-num">{n.stats.buildings}</span>
                  <span className="nbhd-compare-stat-label">Buildings</span>
                </div>
                <div className="nbhd-compare-stat-divider" />
                <div className="nbhd-compare-stat">
                  <span className="nbhd-compare-stat-num">{n.stats.medianPsf}</span>
                  <span className="nbhd-compare-stat-label">Median PSF</span>
                </div>
              </div>

              <div className="nbhd-compare-tags">
                {n.tags.map(tag => (
                  <span key={tag} className="nbhd-tag">{tag}</span>
                ))}
              </div>

              <a
                href={n.condoGuideUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="nbhd-compare-cta"
              >
                Explore {n.name} in Condo Guide →
              </a>
            </div>
          </div>
        ))}
      </div>
    </section>
  )
}
