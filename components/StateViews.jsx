export function LoadingState({ label = 'Loading...' }) {
  return (
    <div className="loading-state">
      <div className="spinner" />
      <span>{label}</span>
    </div>
  )
}

export function ErrorState({ message }) {
  return (
    <div className="error-state">
      <div className="state-icon">!</div>
      <div className="state-title">Could not load</div>
      <div className="state-code">{message}</div>
    </div>
  )
}

export function EmptyState({ message, tip }) {
  return (
    <div className="empty-state">
      <div className="state-icon">—</div>
      <div className="state-title">{message}</div>
      {tip && <div className="state-code">{tip}</div>}
    </div>
  )
}
