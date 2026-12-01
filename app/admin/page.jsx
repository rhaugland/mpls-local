'use client'

import { useState, useEffect } from 'react'
import { supabase } from '@/lib/supabase'
import { useAuth } from '@/contexts/AuthContext'
import AdminApp from '@/components/admin/AdminApp'

// ── Admin Login ────────────────────────────────────────────────────

function AdminLogin() {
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

  return (
    <div className="admin-login-wrap">
      <div className="admin-login-card">
        <div className="admin-login-logo">
          <div className="drg-logo-box" style={{ fontSize: 14 }}>DRG</div>
        </div>
        <p className="admin-login-title">Team Portal</p>
        <p className="admin-login-sub">Sign in with your DRG account</p>

        <input className="admin-input" type="email"    placeholder="Email"    value={email}    onChange={e => setEmail(e.target.value)}    />
        <input className="admin-input" type="password" placeholder="Password" value={password} onChange={e => setPassword(e.target.value)} onKeyDown={e => e.key === 'Enter' && handleSignIn()} />

        {error && <p className="admin-error">{error}</p>}

        <button className="admin-btn-primary" onClick={handleSignIn} disabled={loading}>
          {loading ? 'Signing in…' : 'Sign in'}
        </button>
      </div>
    </div>
  )
}

// ── Claim Profile ──────────────────────────────────────────────────

function ClaimProfile({ claimList, onClaim, onSignOut }) {
  return (
    <div className="admin-login-wrap">
      <div className="admin-login-card">
        <p className="admin-login-title">Who are you?</p>
        <p className="admin-login-sub">Select your DRG profile to claim it</p>
        <div className="admin-claim-list">
          {claimList.map(m => (
            <button key={m.id} className="admin-claim-row" onClick={() => onClaim(m.id)}>
              <div className="admin-claim-avatar">{m.name[0]}</div>
              <div>
                <p className="admin-claim-name">{m.name}</p>
                <p className="admin-claim-title">{m.title}</p>
              </div>
            </button>
          ))}
          {claimList.length === 0 && (
            <p className="admin-login-sub">No unclaimed profiles — contact your admin.</p>
          )}
        </div>
        <button className="admin-btn-ghost" onClick={onSignOut}>Sign out</button>
      </div>
    </div>
  )
}

// ── Page ───────────────────────────────────────────────────────────

export default function AdminPage() {
  const { user, loading: authLoading, signOut } = useAuth()
  const [teamMember, setTeamMember] = useState(null)
  const [claimList,  setClaimList]  = useState([])
  const [checking,   setChecking]   = useState(true)

  useEffect(() => {
    if (authLoading) return
    if (!user) { setChecking(false); return }
    checkAdmin()
  }, [user, authLoading])

  async function checkAdmin() {
    setChecking(true)
    const { data } = await supabase.from('team_members')
      .select('*').eq('auth_user_id', user.id).single()
    if (data) {
      setTeamMember(data)
    } else {
      const { data: unclaimed } = await supabase.from('team_members')
        .select('*').is('auth_user_id', null).order('sort_order')
      setClaimList(unclaimed || [])
    }
    setChecking(false)
  }

  async function claimProfile(memberId) {
    await supabase.from('team_members')
      .update({ auth_user_id: user.id }).eq('id', memberId)
    checkAdmin()
  }

  if (authLoading || checking) {
    return (
      <div className="admin-login-wrap">
        <p style={{ color: '#666', fontSize: 14 }}>Loading…</p>
      </div>
    )
  }

  if (!user)       return <AdminLogin />
  if (!teamMember) return <ClaimProfile claimList={claimList} onClaim={claimProfile} onSignOut={signOut} />
  return <AdminApp teamMember={teamMember} onUpdateMember={setTeamMember} />
}
