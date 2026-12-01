export default function BuyLeaseTab() {
  return (
    <div className="buylease-tab">

      <div className="around-header">
        <p className="section-eyebrow">DRG</p>
        <h2 className="section-title">Buy or Lease</h2>
      </div>

      <div className="buylease-sections">

        <div className="buylease-section">
          <div className="buylease-section-icon">
            <svg width="22" height="22" viewBox="0 0 22 22" fill="none" aria-hidden="true">
              <path d="M3 10.5L11 3L19 10.5V19H14.5V14H7.5V19H3V10.5Z" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round" />
            </svg>
          </div>
          <h3 className="buylease-section-title">Buying a Condo</h3>
          <p className="buylease-section-desc">
            DRG specializes in downtown Minneapolis condos. Our agents know every building, floor plan, and HOA inside out — so you can buy with confidence.
          </p>
          <div className="buylease-steps">
            {['Pre-approval & budget', 'Building + unit selection', 'Offer & negotiation', 'Inspection & closing'].map((step, i) => (
              <div key={i} className="buylease-step">
                <span className="buylease-step-num">{i + 1}</span>
                <span className="buylease-step-label">{step}</span>
              </div>
            ))}
          </div>
          <a href="https://www.drgmpls.com" target="_blank" rel="noopener noreferrer" className="buylease-cta">
            Start Buying →
          </a>
        </div>

        <div className="buylease-section">
          <div className="buylease-section-icon lease">
            <svg width="22" height="22" viewBox="0 0 22 22" fill="none" aria-hidden="true">
              <rect x="3" y="4" width="16" height="15" rx="2" stroke="currentColor" strokeWidth="1.6" />
              <path d="M3 9H19" stroke="currentColor" strokeWidth="1.6" />
              <path d="M8 4V2M14 4V2" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
              <path d="M7 13H11" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" />
              <path d="M7 16H15" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" />
            </svg>
          </div>
          <h3 className="buylease-section-title">Leasing in the City</h3>
          <p className="buylease-section-desc">
            Looking to rent before you buy? We know which buildings offer the best lease terms, what amenities are worth paying for, and how to negotiate.
          </p>
          <div className="buylease-steps">
            {['Define needs & budget', 'Tour top buildings', 'Application & approval', 'Move-in coordination'].map((step, i) => (
              <div key={i} className="buylease-step">
                <span className="buylease-step-num">{i + 1}</span>
                <span className="buylease-step-label">{step}</span>
              </div>
            ))}
          </div>
          <a href="https://www.drgmpls.com" target="_blank" rel="noopener noreferrer" className="buylease-cta">
            Start Leasing →
          </a>
        </div>

      </div>
    </div>
  )
}
