export default function Header() {
  return (
    <header className="drg-header">
      <div className="drg-logo">
        <div className="drg-logo-box">DRG</div>
        <div className="drg-logo-label">
          <span>DOWNTOWN</span>
          <span>DIRECTORY</span>
        </div>
      </div>
      <a
        href="https://condoguide.drgmpls.com"
        target="_blank"
        rel="noopener noreferrer"
        className="drg-header-link"
      >
        Condo Guide →
      </a>
    </header>
  )
}
