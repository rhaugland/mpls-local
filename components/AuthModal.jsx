'use client'

import { useState } from 'react'
import { supabase } from '@/lib/supabase'

export default function AuthModal({ onClose }) {
  const [mode,      setMode]      = useState('signin') // signin | signup | forgot
  const [firstName, setFirstName] = useState('')
  const [lastName,  setLastName]  = useState('')
  const [email,     setEmail]     = useState('')
  const [password,  setPassword]  = useState('')
  const [error,     setError]     = useState('')
  const [loading,   setLoading]   = useState(false)
  const [forgotSent, setForgotSent] = useState(false)

  async function handleSignIn() {
    setLoading(true); setError('')
    const { error } = await supabase.auth.signInWithPassword({ email, password })
    if (error) setError(error.message)
    else onClose()
    setLoading(false)
  }

  async function handleSignUp() {
    if (!firstName.trim()) { setError('First name is required'); return }
    setLoading(true); setError('')
    const { data, error } = await supabase.auth.signUp({ email, password })
    if (error) { setError(error.message); setLoading(false); return }
    // If no session yet (email confirmation on), sign in explicitly first
    if (!data.session) {
      const { error: signInError } = await supabase.auth.signInWithPassword({ email, password })
      if (signInError) { setError('Account created — check your email to confirm before signing in.'); setLoading(false); return }
    }
    // Save profile now that a session is guaranteed
    const { data: { user: authUser } } = await supabase.auth.getUser()
    if (authUser) {
      await supabase.from('profiles').upsert({
        id:         authUser.id,
        first_name: firstName.trim(),
        last_name:  lastName.trim(),
        email,
      })
    }
    onClose()
    setLoading(false)
  }

  async function handleForgot() {
    setLoading(true); setError('')
    const { error } = await supabase.auth.resetPasswordForEmail(email)
    if (error) setError(error.message)
    else setForgotSent(true)
    setLoading(false)
  }

  const submit = mode === 'signup' ? handleSignUp : mode === 'forgot' ? handleForgot : handleSignIn
  const canSubmit = email.trim() && (mode === 'forgot' || password.trim())

  return (
    <div className="msg-overlay" onClick={e => { if (e.target === e.currentTarget) onClose() }}>
      <div className="msg-sheet">
        <div className="msg-handle" />

        <div className="msg-header">
          <div>
            <p className="msg-title">
              {mode === 'signup' ? 'Create account' : mode === 'forgot' ? 'Reset password' : 'Sign in'}
            </p>
            <p className="msg-subtitle">DRG Downtown Directory</p>
          </div>
          <button className="msg-close-btn" onClick={onClose}>
            <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
              <path d="M2 2L12 12M12 2L2 12" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round"/>
            </svg>
          </button>
        </div>

        {forgotSent ? (
          <div className="msg-success">
            <div className="msg-success-icon">
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
                <path d="M5 13L9 17L19 7" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
              </svg>
            </div>
            <p className="msg-success-title">Check your email</p>
            <p className="msg-success-text">We sent a reset link to {email}.</p>
            <button className="msg-send-btn" onClick={() => { setMode('signin'); setForgotSent(false) }}>
              Back to sign in
            </button>
          </div>
        ) : (
          <>
            {mode === 'signup' && (
              <div className="auth-name-row">
                <div className="msg-field">
                  <label className="msg-label">First name</label>
                  <input className="msg-input" type="text" placeholder="First" value={firstName} onChange={e => setFirstName(e.target.value)} />
                </div>
                <div className="msg-field">
                  <label className="msg-label">Last name</label>
                  <input className="msg-input" type="text" placeholder="Last" value={lastName} onChange={e => setLastName(e.target.value)} />
                </div>
              </div>
            )}

            <div className="msg-field">
              <label className="msg-label">Email</label>
              <input className="msg-input" type="email" placeholder="you@example.com" value={email} onChange={e => setEmail(e.target.value)} />
            </div>

            {mode !== 'forgot' && (
              <div className="msg-field">
                <label className="msg-label">Password</label>
                <input className="msg-input" type="password" placeholder="••••••••" value={password} onChange={e => setPassword(e.target.value)} onKeyDown={e => e.key === 'Enter' && canSubmit && submit()} />
              </div>
            )}

            {error && <p className="msg-error">{error}</p>}

            <button className={`msg-send-btn${!canSubmit ? ' disabled' : ''}`} onClick={submit} disabled={loading || !canSubmit}>
              {loading ? 'Please wait...' : mode === 'signup' ? 'Create account' : mode === 'forgot' ? 'Send reset email' : 'Sign in'}
            </button>

            <div className="auth-switch">
              {mode === 'signin' && <>
                <button className="auth-switch-link" onClick={() => { setMode('signup'); setError('') }}>Create account</button>
                <span className="auth-switch-sep">·</span>
                <button className="auth-switch-link" onClick={() => { setMode('forgot'); setError('') }}>Forgot password?</button>
              </>}
              {mode === 'signup' && (
                <button className="auth-switch-link" onClick={() => { setMode('signin'); setError('') }}>Already have an account? Sign in</button>
              )}
              {mode === 'forgot' && (
                <button className="auth-switch-link" onClick={() => { setMode('signin'); setError('') }}>Back to sign in</button>
              )}
            </div>
          </>
        )}
      </div>
    </div>
  )
}
