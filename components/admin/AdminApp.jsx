'use client'

import { useState, useEffect } from 'react'
import { useAuth } from '@/contexts/AuthContext'
import { supabase } from '@/lib/supabase'
import ProfileTab  from '@/components/admin/ProfileTab'
import MessagesTab from '@/components/admin/MessagesTab'
import CommentsTab from '@/components/admin/CommentsTab'
import ArticlesTab from '@/components/admin/ArticlesTab'

// ── Account Panel ──────────────────────────────────────────────────

function AccountPanel({ teamMember, onClose, onUpdateMember }) {
  const nameParts  = teamMember.name.trim().split(' ')
  const [firstName, setFirstName] = useState(nameParts[0] || '')
  const [lastName,  setLastName]  = useState(nameParts.slice(1).join(' ') || '')
  const [email,     setEmail]     = useState('')
  const [password,  setPassword]  = useState('')
  const [confirm,   setConfirm]   = useState('')
  const [saving,    setSaving]    = useState(false)
  const [msg,       setMsg]       = useState('')
  const [err,       setErr]       = useState('')

  // Load current email from Supabase auth
  useState(() => {
    supabase.auth.getUser().then(({ data }) => {
      if (data?.user?.email) setEmail(data.user.email)
    })
  })

  async function handleSave() {
    setErr(''); setMsg('')
    if (password && password !== confirm) { setErr('Passwords do not match.'); return }
    if (password && password.length < 6)  { setErr('Password must be at least 6 characters.'); return }
    setSaving(true)

    // Update name in team_members
    const fullName = [firstName.trim(), lastName.trim()].filter(Boolean).join(' ')
    if (fullName && fullName !== teamMember.name) {
      const { data, error } = await supabase.from('team_members')
        .update({ name: fullName }).eq('id', teamMember.id).select().single()
      if (!error && data) onUpdateMember(data)
      else { setErr('Could not update name.'); setSaving(false); return }
    }

    // Update email and/or password via Supabase Auth
    const authUpdates = {}
    const { data: { user } } = await supabase.auth.getUser()
    if (email.trim() && email.trim() !== user?.email) authUpdates.email = email.trim()
    if (password) authUpdates.password = password

    if (Object.keys(authUpdates).length > 0) {
      const { error: authErr } = await supabase.auth.updateUser(authUpdates)
      if (authErr) { setErr(authErr.message); setSaving(false); return }
    }

    setSaving(false)
    setMsg('Saved!')
    setPassword(''); setConfirm('')
    setTimeout(() => setMsg(''), 2500)
  }

  return (
    <div className="admin-account-overlay" onClick={e => { if (e.target === e.currentTarget) onClose() }}>
      <div className="admin-account-sheet">
        <div className="msg-handle" />
        <div className="admin-account-header">
          <p className="admin-panel-title" style={{ margin: 0 }}>My Account</p>
          <button className="msg-close-btn" onClick={onClose}>
            <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
              <path d="M2 2L12 12M12 2L2 12" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round"/>
            </svg>
          </button>
        </div>

        <div className="admin-account-body">
          <div className="admin-account-row">
            <div className="admin-field" style={{ flex: 1 }}>
              <label className="admin-label">First name</label>
              <input className="admin-input" value={firstName} onChange={e => setFirstName(e.target.value)} />
            </div>
            <div className="admin-field" style={{ flex: 1 }}>
              <label className="admin-label">Last name</label>
              <input className="admin-input" value={lastName} onChange={e => setLastName(e.target.value)} />
            </div>
          </div>

          <div className="admin-field">
            <label className="admin-label">Email</label>
            <input className="admin-input" type="email" value={email} onChange={e => setEmail(e.target.value)} />
          </div>

          <div className="admin-field">
            <label className="admin-label">New password</label>
            <p className="admin-field-hint">Leave blank to keep current password</p>
            <input className="admin-input" type="password" placeholder="••••••••" value={password} onChange={e => setPassword(e.target.value)} />
          </div>

          {password && (
            <div className="admin-field">
              <label className="admin-label">Confirm password</label>
              <input className="admin-input" type="password" placeholder="••••••••" value={confirm} onChange={e => setConfirm(e.target.value)} />
            </div>
          )}

          {err && <p className="admin-error">{err}</p>}

          <button className="admin-btn-primary" onClick={handleSave} disabled={saving}>
            {msg || (saving ? 'Saving…' : 'Save changes')}
          </button>
        </div>
      </div>
    </div>
  )
}

function IconMessages({ active }) {
  return (
    <svg width="22" height="22" viewBox="0 0 22 22" fill="none" aria-hidden="true">
      <path d="M4 4h14a1 1 0 0 1 1 1v9a1 1 0 0 1-1 1H7l-4 3V5a1 1 0 0 1 1-1Z"
        stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round"
        fill={active ? 'currentColor' : 'none'} fillOpacity={active ? 0.12 : 0} />
    </svg>
  )
}

function IconProfile({ active }) {
  return (
    <svg width="22" height="22" viewBox="0 0 22 22" fill="none" aria-hidden="true">
      <circle cx="11" cy="8" r="3" stroke="currentColor" strokeWidth="1.6"
        fill={active ? 'currentColor' : 'none'} fillOpacity={active ? 0.2 : 0} />
      <path d="M4 19c0-3.87 3.13-7 7-7s7 3.13 7 7" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
    </svg>
  )
}

function IconComments({ active }) {
  return (
    <svg width="22" height="22" viewBox="0 0 22 22" fill="none" aria-hidden="true">
      <circle cx="11" cy="11" r="8" stroke="currentColor" strokeWidth="1.6"
        fill={active ? 'currentColor' : 'none'} fillOpacity={active ? 0.1 : 0} />
      <path d="M7.5 10h7M7.5 13h4.5" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" />
    </svg>
  )
}

function IconArticles({ active }) {
  return (
    <svg width="22" height="22" viewBox="0 0 22 22" fill="none" aria-hidden="true">
      <rect x="3" y="2" width="16" height="18" rx="2" stroke="currentColor" strokeWidth="1.6"
        fill={active ? 'currentColor' : 'none'} fillOpacity={active ? 0.08 : 0} />
      <path d="M7 7h8M7 11h8M7 15h5" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" />
      <circle cx="16" cy="16" r="3.5" fill="var(--white)" stroke="currentColor" strokeWidth="1.4" />
      <path d="M16 14.5v3M14.5 16h3" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" />
    </svg>
  )
}

const TABS = [
  { id: 'messages', label: 'Messages', Icon: IconMessages },
  { id: 'profile',  label: 'Profile',  Icon: IconProfile  },
  { id: 'comments', label: 'Comments', Icon: IconComments  },
  { id: 'articles', label: 'Articles', Icon: IconArticles  },
]

export default function AdminApp({ teamMember, onUpdateMember }) {
  const { signOut } = useAuth()
  const [tab,         setTab]         = useState('messages')
  const [showAccount, setShowAccount] = useState(false)

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' })
  }, [tab])

  const initials = teamMember.name.split(' ').map(w => w[0]).join('').slice(0, 2).toUpperCase()

  return (
    <div className="app-shell">

      <header className="drg-header">
        <div className="drg-logo">
          <div className="drg-logo-box">DRG</div>
          <div className="drg-logo-label">
            <span>TEAM</span>
            <span>PORTAL</span>
          </div>
        </div>
        <div className="drg-header-right">
          <button className="admin-me-chip" onClick={() => setShowAccount(true)} aria-label="My account">
            {teamMember.photo_url
              ? <img src={teamMember.photo_url} alt={teamMember.name} className="admin-me-photo" />
              : <span className="admin-me-initials">{initials}</span>
            }
          </button>
          <button className="drg-auth-btn" onClick={signOut} aria-label="Sign out">
            <svg width="15" height="15" viewBox="0 0 15 15" fill="none" aria-hidden="true">
              <path d="M5 7.5h8M10 5l3 2.5L10 10M6 3H2v9h4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
            </svg>
          </button>
        </div>
      </header>

      <main className="tab-content">
        {tab === 'messages' && <MessagesTab teamMember={teamMember} />}
        {tab === 'profile'  && <ProfileTab  teamMember={teamMember} onUpdate={onUpdateMember} />}
        {tab === 'comments' && <CommentsTab teamMember={teamMember} />}
        {tab === 'articles' && <ArticlesTab teamMember={teamMember} />}
      </main>

      <nav className="bottom-nav">
        {TABS.map(({ id, label, Icon }) => (
          <button
            key={id}
            className={`bottom-nav-btn${tab === id ? ' active' : ''}`}
            onClick={() => setTab(id)}
          >
            <Icon active={tab === id} />
            <span>{label}</span>
          </button>
        ))}
      </nav>

      {showAccount && (
        <AccountPanel
          teamMember={teamMember}
          onClose={() => setShowAccount(false)}
          onUpdateMember={onUpdateMember}
        />
      )}

    </div>
  )
}
