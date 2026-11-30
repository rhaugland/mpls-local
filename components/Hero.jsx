export default function Hero() {
  return (
    <section className="hero">
      <div className="hero-inner">
        <p className="hero-eyebrow">Minneapolis, MN</p>
        <h1 className="hero-title">Downtown<br />Living<br />Starts Here.</h1>
        <p className="hero-sub">
          Your guide to restaurants, nightlife, coffee, shopping,
          and everything that makes downtown home.
        </p>
      </div>

      <div className="hero-stats">
        <div className="hero-stat">
          <span className="hero-stat-num">93</span>
          <span className="hero-stat-label">Walk Score</span>
        </div>
        <div className="hero-stat-divider" />
        <div className="hero-stat">
          <span className="hero-stat-num">90</span>
          <span className="hero-stat-label">Transit Score</span>
        </div>
        <div className="hero-stat-divider" />
        <div className="hero-stat">
          <span className="hero-stat-num">21K</span>
          <span className="hero-stat-label">Residents</span>
        </div>
        <div className="hero-stat-divider" />
        <div className="hero-stat">
          <span className="hero-stat-num">9.5mi</span>
          <span className="hero-stat-label">Skyways</span>
        </div>
      </div>
    </section>
  )
}
