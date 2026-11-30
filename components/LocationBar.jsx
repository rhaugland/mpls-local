'use client'

export default function LocationBar({ locating }) {
  const today = new Date().toLocaleDateString('en-US', {
    weekday: 'long',
    month: 'short',
    day: 'numeric',
  })

  return (
    <header className="location-bar">
      <div>
        <div className="app-name">MPLS</div>
        <div className="location-status">
          <span className={`loc-dot${locating ? ' pulsing' : ''}`} />
          {locating ? 'Locating...' : 'Minneapolis, MN'}
        </div>
      </div>
      <div className="today-date">{today}</div>
    </header>
  )
}
