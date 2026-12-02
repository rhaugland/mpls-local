'use client'

import { useState, useEffect } from 'react'

// ── Bar Chart ──────────────────────────────────────────────────────

function BarChart({ data, color }) {
  if (!data?.length) return <div className="dash-chart-empty">No data yet</div>
  const max = Math.max(...data.map(d => d.value), 1)

  return (
    <div className="dash-chart-wrap">
      <div className="dash-bars">
        {data.map((d, i) => (
          <div key={i} className="dash-bar-col" title={`${d.label}: ${d.value}`}>
            <div
              className="dash-bar"
              style={{
                height: `${Math.max((d.value / max) * 100, d.value > 0 ? 4 : 0)}%`,
                background: color,
              }}
            />
          </div>
        ))}
      </div>
      <div className="dash-x-labels">
        {data.map((d, i) => {
          const step = Math.ceil(data.length / 5)
          const show = i === 0 || i === data.length - 1 || i % step === 0
          return (
            <span key={i} className="dash-x-label" style={{ opacity: show ? 1 : 0 }}>
              {d.label}
            </span>
          )
        })}
      </div>
    </div>
  )
}

// ── Stat Card ──────────────────────────────────────────────────────

function StatCard({ title, total, totalLabel, data, color, ranges, range, onRange }) {
  const periodTotal = data?.reduce((s, d) => s + d.value, 0) ?? 0
  const currentRange = ranges.find(r => r.id === range)

  return (
    <div className="dash-card">
      <div className="dash-card-top">
        <div className="dash-card-meta">
          <p className="dash-card-eyebrow">{title}</p>
          <p className="dash-card-big">{total?.toLocaleString() ?? '—'}</p>
          <p className="dash-card-sub">{totalLabel}</p>
        </div>
        <div className="dash-range-pills">
          {ranges.map(r => (
            <button
              key={r.id}
              className={`dash-range-pill${range === r.id ? ' active' : ''}`}
              onClick={() => onRange(r.id)}
            >{r.label}</button>
          ))}
        </div>
      </div>

      <div className="dash-period-row">
        <span className="dash-period-count">{periodTotal.toLocaleString()}</span>
        <span className="dash-period-label">in the last {currentRange?.label}</span>
      </div>

      <BarChart data={data} color={color} />
    </div>
  )
}

// ── Dashboard ──────────────────────────────────────────────────────

export default function DashboardPage() {
  const [authed,      setAuthed]      = useState(false)
  const [checking,    setChecking]    = useState(true)
  const [email,       setEmail]       = useState('')
  const [password,    setPassword]    = useState('')
  const [loginErr,    setLoginErr]    = useState('')
  const [loggingIn,   setLoggingIn]   = useState(false)
  const [stats,       setStats]       = useState(null)
  const [loadingData, setLoadingData] = useState(false)
  const [viewRange,   setViewRange]   = useState('week')
  const [signupRange, setSignupRange] = useState('week')

  const VIEW_RANGES   = [{ id: 'day', label: '24h' }, { id: 'week', label: '7 days' }, { id: 'month', label: '30 days' }]
  const SIGNUP_RANGES = [{ id: 'week', label: '7 days' }, { id: 'month', label: '30 days' }]

  async function loadStats() {
    setLoadingData(true)
    try {
      const res = await fetch('/api/dashboard/stats')
      if (res.ok) {
        const data = await res.json()
        setStats(data)
        setAuthed(true)
      }
    } catch {}
    setLoadingData(false)
  }

  useEffect(() => {
    fetch('/api/dashboard/stats')
      .then(r => r.ok ? r.json() : null)
      .then(data => { if (data) { setStats(data); setAuthed(true) } })
      .catch(() => {})
      .finally(() => setChecking(false))
  }, [])

  async function handleLogin(e) {
    e.preventDefault()
    setLoggingIn(true); setLoginErr('')
    try {
      const res = await fetch('/api/dashboard/auth', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password }),
      })
      if (!res.ok) { setLoginErr('Incorrect email or password.'); setLoggingIn(false); return }
      await loadStats()
    } catch {
      setLoginErr('Something went wrong — try again.')
    }
    setLoggingIn(false)
  }

  async function handleSignOut() {
    await fetch('/api/dashboard/auth', { method: 'DELETE' })
    setAuthed(false); setStats(null)
  }

  if (checking) {
    return (
      <div className="dash-gate">
        <p className="dash-gate-loading">Loading…</p>
      </div>
    )
  }

  if (!authed) {
    return (
      <div className="dash-gate">
        <div className="dash-login-card">
          <div className="dash-login-brand">
            <div className="drg-logo-box" style={{ fontSize: 13, padding: '6px 10px' }}>DRG</div>
            <span className="dash-login-brand-label">Dashboard</span>
          </div>

          <form onSubmit={handleLogin} className="dash-login-form">
            <div className="admin-field">
              <label className="admin-label">Email</label>
              <input
                className="admin-input"
                type="email"
                placeholder="you@drg.com"
                value={email}
                onChange={e => setEmail(e.target.value)}
                autoComplete="email"
              />
            </div>
            <div className="admin-field">
              <label className="admin-label">Password</label>
              <input
                className="admin-input"
                type="password"
                placeholder="••••••••"
                value={password}
                onChange={e => setPassword(e.target.value)}
                autoComplete="current-password"
              />
            </div>
            {loginErr && <p className="admin-error">{loginErr}</p>}
            <button
              className="admin-btn-primary"
              type="submit"
              disabled={loggingIn || !email || !password}
            >
              {loggingIn ? 'Signing in…' : 'Sign in'}
            </button>
          </form>
        </div>
      </div>
    )
  }

  return (
    <div className="dash-page">

      <header className="drg-header">
        <div className="drg-logo">
          <div className="drg-logo-box">DRG</div>
          <div className="drg-logo-label">
            <span>ANALYTICS</span>
            <span>DASHBOARD</span>
          </div>
        </div>
        <button className="dash-signout-btn" onClick={handleSignOut}>Sign out</button>
      </header>

      {loadingData && (
        <div className="dash-loading-bar">
          <p className="dash-loading-text">Loading…</p>
        </div>
      )}

      {stats && !loadingData && (
        <>
          {/* Summary row */}
          <div className="dash-summary-row">
            <div className="dash-summary-card">
              <p className="dash-summary-label">Total Hits</p>
              <p className="dash-summary-value">{stats.totals?.views?.toLocaleString() ?? '—'}</p>
            </div>
            <div className="dash-summary-card">
              <p className="dash-summary-label">Total Sign-ups</p>
              <p className="dash-summary-value">{stats.totals?.signups?.toLocaleString() ?? '—'}</p>
            </div>
          </div>

          <div className="dash-cards">
            <StatCard
              title="Website Hits"
              total={stats.totals?.views}
              totalLabel="all time"
              data={stats.views?.[viewRange]}
              color="var(--navy)"
              ranges={VIEW_RANGES}
              range={viewRange}
              onRange={setViewRange}
            />
            <StatCard
              title="User Sign-ups"
              total={stats.totals?.signups}
              totalLabel="all time"
              data={stats.signups?.[signupRange]}
              color="#2563eb"
              ranges={SIGNUP_RANGES}
              range={signupRange}
              onRange={setSignupRange}
            />
          </div>
        </>
      )}
    </div>
  )
}
