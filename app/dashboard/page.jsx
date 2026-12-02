'use client'

import { useState, useEffect } from 'react'

// ── Bar Chart ──────────────────────────────────────────────────────

function BarChart({ data, color = '#1a2e4a' }) {
  if (!data?.length) return null
  const max = Math.max(...data.map(d => d.value), 1)
  const W = data.length
  const barW = Math.max(2, Math.floor(560 / W) - 2)
  const gap  = Math.floor(560 / W)

  return (
    <div className="dash-chart-wrap">
      <svg viewBox={`0 0 ${W * gap} 80`} className="dash-chart-svg" preserveAspectRatio="none">
        {data.map((d, i) => {
          const h = Math.max((d.value / max) * 72, d.value > 0 ? 4 : 0)
          return (
            <g key={i}>
              <rect
                x={i * gap + (gap - barW) / 2}
                y={80 - h}
                width={barW}
                height={h}
                fill={color}
                rx={2}
                opacity={0.85}
              />
              {d.value > 0 && (
                <title>{d.label}: {d.value}</title>
              )}
            </g>
          )
        })}
      </svg>
      <div className="dash-chart-labels">
        {data.map((d, i) => {
          const show = data.length <= 10 || i === 0 || i === data.length - 1 || i % Math.ceil(data.length / 6) === 0
          return (
            <span key={i} className="dash-chart-label" style={{ opacity: show ? 1 : 0 }}>
              {d.label.length > 5 ? d.label.slice(5) : d.label}
            </span>
          )
        })}
      </div>
    </div>
  )
}

// ── Stat Card ──────────────────────────────────────────────────────

function StatCard({ title, total, data, color, ranges, range, onRange }) {
  return (
    <div className="dash-card">
      <div className="dash-card-header">
        <div>
          <p className="dash-card-title">{title}</p>
          <p className="dash-card-total">{total?.toLocaleString() ?? '—'} <span>all time</span></p>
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
      <div className="dash-card-sum">
        {data ? data.reduce((s, d) => s + d.value, 0).toLocaleString() : '—'}
        <span> {ranges.find(r => r.id === range)?.label.toLowerCase()}</span>
      </div>
      <BarChart data={data} color={color} />
    </div>
  )
}

// ── Dashboard ──────────────────────────────────────────────────────

export default function DashboardPage() {
  const [authed,     setAuthed]     = useState(false)
  const [checking,   setChecking]   = useState(true)
  const [email,      setEmail]      = useState('')
  const [password,   setPassword]   = useState('')
  const [loginErr,   setLoginErr]   = useState('')
  const [loggingIn,  setLoggingIn]  = useState(false)
  const [stats,      setStats]      = useState(null)
  const [loading,    setLoading]    = useState(false)
  const [viewRange,  setViewRange]  = useState('week')
  const [signupRange, setSignupRange] = useState('week')

  const VIEW_RANGES   = [{ id: 'day', label: '24h' }, { id: 'week', label: '7d' }, { id: 'month', label: '30d' }]
  const SIGNUP_RANGES = [{ id: 'week', label: '7d' }, { id: 'month', label: '30d' }]

  // Check if already authed by hitting stats endpoint
  useEffect(() => {
    fetch('/api/dashboard/stats')
      .then(r => {
        if (r.ok) { setAuthed(true); return r.json() }
        return null
      })
      .then(data => { if (data) setStats(data) })
      .finally(() => setChecking(false))
  }, [])

  async function handleLogin(e) {
    e.preventDefault()
    setLoggingIn(true); setLoginErr('')
    const res  = await fetch('/api/dashboard/auth', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password }),
    })
    if (!res.ok) { setLoginErr('Incorrect email or password.'); setLoggingIn(false); return }
    setAuthed(true)
    setLoading(true)
    const data = await fetch('/api/dashboard/stats').then(r => r.json())
    setStats(data)
    setLoading(false)
    setLoggingIn(false)
  }

  async function handleSignOut() {
    await fetch('/api/dashboard/auth', { method: 'DELETE' })
    setAuthed(false); setStats(null)
  }

  if (checking) {
    return (
      <div className="dash-loading">
        <p>Loading…</p>
      </div>
    )
  }

  if (!authed) {
    return (
      <div className="dash-login-wrap">
        <div className="dash-login-card">
          <div className="dash-login-logo">
            <div className="drg-logo-box" style={{ fontSize: 14 }}>DRG</div>
          </div>
          <p className="dash-login-title">Dashboard</p>
          <form onSubmit={handleLogin} style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            <input
              className="admin-input"
              type="email"
              placeholder="Email"
              value={email}
              onChange={e => setEmail(e.target.value)}
              autoComplete="email"
            />
            <input
              className="admin-input"
              type="password"
              placeholder="Password"
              value={password}
              onChange={e => setPassword(e.target.value)}
              autoComplete="current-password"
            />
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
    <div className="dash-wrap">
      <div className="dash-header">
        <div className="dash-header-left">
          <div className="drg-logo-box" style={{ fontSize: 13 }}>DRG</div>
          <h1 className="dash-title">Dashboard</h1>
        </div>
        <button className="dash-signout" onClick={handleSignOut}>Sign out</button>
      </div>

      {loading && <p className="dash-status">Loading stats…</p>}

      {stats && (
        <div className="dash-cards">
          <StatCard
            title="Website Hits"
            total={stats.totals?.views}
            data={stats.views?.[viewRange]}
            color="#1a2e4a"
            ranges={VIEW_RANGES}
            range={viewRange}
            onRange={setViewRange}
          />
          <StatCard
            title="User Sign-ups"
            total={stats.totals?.signups}
            data={stats.signups?.[signupRange]}
            color="#2563eb"
            ranges={SIGNUP_RANGES}
            range={signupRange}
            onRange={setSignupRange}
          />
        </div>
      )}
    </div>
  )
}
