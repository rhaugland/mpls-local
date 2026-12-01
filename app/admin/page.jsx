'use client'

import { useState, useEffect } from 'react'
import { supabase } from '@/lib/supabase'
import { useAuth } from '@/contexts/AuthContext'
import AdminApp from '@/components/admin/AdminApp'

// ── Sign In / Sign Up ──────────────────────────────────────────────

function AuthGate() {
  const [mode,     setMode]     = useState('signin')
  const [email,    setEmail]    = useState('')
  const [password, setPassword] = useState('')
  const [error,    setError]    = useState('')
  const [loading,  setLoading]  = useState(false)

  async function handleSignIn() {
    setLoading(true); setError('')
    const { error } = await supabase.auth.signInWithPassword({ email, password })
    if (error) setError(error.message)
    setLoading(false)
  }

  async function handleSignUp() {
    setLoading(true); setError('')
    const { data, error } = await supabase.auth.signUp({ email, password })
    if (error) { setError(error.message); setLoading(false); return }
    if (!data.session) {
      const { error: signInErr } = await supabase.auth.signInWithPassword({ email, password })
      if (signInErr) { setError(signInErr.message); setLoading(false); return }
    }
    setLoading(false)
    // After this, AdminPage re-renders with user set → shows ProfileSetup
  }

  const submit   = mode === 'signup' ? handleSignUp : handleSignIn
  const canSubmit = email.trim() && password.trim()

  return (
    <div className="admin-login-wrap">
      <div className="admin-login-card">
        <div className="admin-login-logo">
          <div className="drg-logo-box" style={{ fontSize: 14 }}>DRG</div>
        </div>
        <p className="admin-login-title">Team Portal</p>

        <div className="admin-mode-toggle">
          <button className={`admin-mode-btn${mode === 'signin' ? ' active' : ''}`}
            onClick={() => { setMode('signin'); setError('') }}>Sign in</button>
          <button className={`admin-mode-btn${mode === 'signup' ? ' active' : ''}`}
            onClick={() => { setMode('signup'); setError('') }}>Create account</button>
        </div>

        <input className="admin-input" type="email"    placeholder="Email"    value={email}    onChange={e => setEmail(e.target.value)} />
        <input className="admin-input" type="password" placeholder="Password" value={password} onChange={e => setPassword(e.target.value)}
          onKeyDown={e => e.key === 'Enter' && canSubmit && submit()} />

        {error && <p className="admin-error">{error}</p>}

        <button className="admin-btn-primary" onClick={submit} disabled={loading || !canSubmit}>
          {loading ? 'Please wait…' : mode === 'signup' ? 'Create account' : 'Sign in'}
        </button>
      </div>
    </div>
  )
}

// ── Profile Setup (logged in, no team member row yet) ──────────────

function ProfileSetup({ user, onCreated }) {
  const { signOut } = useAuth()
  const [name,    setName]    = useState('')
  const [title,   setTitle]   = useState('')
  const [error,   setError]   = useState('')
  const [loading, setLoading] = useState(false)

  async function handleCreate() {
    if (!name.trim()) { setError('Name is required'); return }
    setLoading(true); setError('')
    const agentKey = name.trim().split(' ')[0].toLowerCase().replace(/[^a-z0-9]/g, '')
      + '_' + user.id.slice(0, 4)
    const { data, error } = await supabase.from('team_members').insert({
      auth_user_id: user.id,
      agent_key:    agentKey,
      name:         name.trim(),
      title:        title.trim() || 'DRG Agent',
      bio:          '',
      fun_facts:    [],
      sort_order:   0,
    }).select().single()
    if (error) { setError(error.message); setLoading(false); return }
    onCreated(data)
    setLoading(false)
  }

  return (
    <div className="admin-login-wrap">
      <div className="admin-login-card">
        <div className="admin-login-logo">
          <div className="drg-logo-box" style={{ fontSize: 14 }}>DRG</div>
        </div>
        <p className="admin-login-title">Set up your profile</p>
        <p className="admin-login-sub">This appears in the Team tab on the app.</p>

        <input className="admin-input" type="text" placeholder="Your full name"
          value={name} onChange={e => setName(e.target.value)} />
        <input className="admin-input" type="text" placeholder="Title (e.g. Managing Broker)"
          value={title} onChange={e => setTitle(e.target.value)}
          onKeyDown={e => e.key === 'Enter' && handleCreate()} />

        {error && <p className="admin-error">{error}</p>}

        <button className="admin-btn-primary" onClick={handleCreate} disabled={loading || !name.trim()}>
          {loading ? 'Creating…' : 'Create profile'}
        </button>
        <button className="admin-btn-ghost" onClick={signOut}>Sign out</button>
      </div>
    </div>
  )
}

// ── Page ───────────────────────────────────────────────────────────

export default function AdminPage() {
  const { user, loading: authLoading } = useAuth()
  const [teamMember, setTeamMember] = useState(null)
  const [checking,   setChecking]   = useState(true)

  useEffect(() => {
    if (authLoading) return
    if (!user) { setChecking(false); return }
    checkMember()
  }, [user, authLoading])

  async function checkMember() {
    setChecking(true)
    const { data } = await supabase.from('team_members')
      .select('*').eq('auth_user_id', user.id).single()
    setTeamMember(data || null)
    setChecking(false)
  }

  if (authLoading || checking) {
    return (
      <div className="admin-login-wrap">
        <p style={{ color: '#666', fontSize: 14 }}>Loading…</p>
      </div>
    )
  }

  if (!user)       return <AuthGate />
  if (!teamMember) return <ProfileSetup user={user} onCreated={setTeamMember} />
  return <AdminApp teamMember={teamMember} onUpdateMember={setTeamMember} />
}
