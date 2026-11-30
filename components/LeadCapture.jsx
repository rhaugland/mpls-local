'use client'

import { useState } from 'react'

export default function LeadCapture() {
  const [form, setForm] = useState({ name: '', email: '' })
  const [status, setStatus] = useState('idle') // idle | loading | success | error

  async function handleSubmit(e) {
    e.preventDefault()
    if (!form.name || !form.email) return
    setStatus('loading')
    try {
      const res = await fetch('/api/leads', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      })
      if (res.ok) {
        setStatus('success')
      } else {
        setStatus('error')
      }
    } catch {
      setStatus('error')
    }
  }

  return (
    <section className="lead-section">
      <div className="lead-inner">
        {status === 'success' ? (
          <div className="lead-success">
            <div className="lead-success-icon">✓</div>
            <h3 className="lead-success-title">You're on the list.</h3>
            <p className="lead-success-sub">
              A DRG expert will send your Downtown Market Report shortly.
            </p>
          </div>
        ) : (
          <>
            <p className="lead-eyebrow">Free Resource</p>
            <h2 className="lead-title">Get the Downtown<br />Market Report.</h2>
            <p className="lead-sub">
              Pricing trends, top buildings, neighborhood insights —
              curated by the people who know downtown best.
            </p>

            <form className="lead-form" onSubmit={handleSubmit}>
              <input
                className="lead-input"
                type="text"
                placeholder="Your name"
                value={form.name}
                onChange={e => setForm(f => ({ ...f, name: e.target.value }))}
                required
              />
              <input
                className="lead-input"
                type="email"
                placeholder="Email address"
                value={form.email}
                onChange={e => setForm(f => ({ ...f, email: e.target.value }))}
                required
              />
              <button
                className="lead-btn"
                type="submit"
                disabled={status === 'loading'}
              >
                {status === 'loading' ? 'Sending...' : 'Get the Report →'}
              </button>
              {status === 'error' && (
                <p className="lead-error">Something went wrong. Try again.</p>
              )}
            </form>

            <p className="lead-fine">
              No spam. DRG respects your inbox.
            </p>
          </>
        )}
      </div>
    </section>
  )
}
