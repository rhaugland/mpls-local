'use client'

import { useState, useEffect } from 'react'
import { useAuth } from '@/contexts/AuthContext'
import { supabase } from '@/lib/supabase'

function fmt(n) {
  return n?.toLocaleString('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 }) ?? '$0'
}

export default function ProfilePanel({ onClose, onOpenMessages }) {
  const { user, profile, updateProfile, signOut } = useAuth()

  const [firstName, setFirstName] = useState(profile?.first_name || '')
  const [lastName,  setLastName]  = useState(profile?.last_name  || '')
  const [saving,    setSaving]    = useState(false)
  const [saveMsg,   setSaveMsg]   = useState('')
  const [messages,  setMessages]  = useState([])
  const [budget,    setBudget]    = useState(null)

  useEffect(() => {
    if (!user) return
    supabase.from('messages').select('*').eq('user_id', user.id)
      .order('created_at', { ascending: false }).limit(8)
      .then(({ data }) => setMessages(data || []))
    supabase.from('saved_budgets').select('*').eq('user_id', user.id).single()
      .then(({ data }) => setBudget(data))
  }, [user])

  async function handleSave() {
    setSaving(true)
    const { error } = await updateProfile({ first_name: firstName.trim(), last_name: lastName.trim() })
    setSaveMsg(error ? 'Error — try again.' : 'Saved!')
    setSaving(false)
    setTimeout(() => setSaveMsg(''), 2500)
  }

  async function handleSignOut() {
    await signOut()
    onClose()
  }

  const initials = (profile?.first_name?.[0] || user?.email?.[0] || '?').toUpperCase()
  const displayName = [profile?.first_name, profile?.last_name].filter(Boolean).join(' ') || 'My Account'

  return (
    <div className="msg-overlay" onClick={e => { if (e.target === e.currentTarget) onClose() }}>
      <div className="msg-sheet profile-sheet">
        <div className="msg-handle" />

        {/* Header */}
        <div className="profile-header">
          <div className="profile-header-left">
            <div className="profile-avatar">{initials}</div>
            <div>
              <p className="msg-title">{displayName}</p>
              <p className="msg-subtitle">{user?.email}</p>
            </div>
          </div>
          <button className="msg-close-btn" onClick={onClose}>
            <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
              <path d="M2 2L12 12M12 2L2 12" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round"/>
            </svg>
          </button>
        </div>

        {/* Profile */}
        <div className="profile-section">
          <p className="profile-section-title">Profile</p>
          <div className="auth-name-row">
            <div className="msg-field">
              <label className="msg-label">First name</label>
              <input className="msg-input" type="text" value={firstName} onChange={e => setFirstName(e.target.value)} />
            </div>
            <div className="msg-field">
              <label className="msg-label">Last name</label>
              <input className="msg-input" type="text" value={lastName} onChange={e => setLastName(e.target.value)} />
            </div>
          </div>
          <div className="msg-field">
            <label className="msg-label">Email</label>
            <input className="msg-input" type="email" value={user?.email || ''} disabled style={{ opacity: 0.5 }} />
          </div>
          <button className={`profile-save-btn${saveMsg === 'Saved!' ? ' saved' : ''}`} onClick={handleSave} disabled={saving}>
            {saveMsg || (saving ? 'Saving...' : 'Save changes')}
          </button>
        </div>

        {/* Saved budget */}
        {budget && (
          <div className="profile-section">
            <p className="profile-section-title">Saved Budget</p>
            <div className="profile-budget-card">
              <span className={`intent-badge ${budget.type}`}>
                {budget.type === 'buy' ? 'Buying' : 'Leasing'}
              </span>
              <p className="profile-budget-desc">
                {budget.type === 'buy'
                  ? `${fmt(budget.data.price)} · ${budget.data.downPct}% down · ${budget.data.rate}% rate`
                  : `${fmt(budget.data.income)}/mo take-home · ${fmt(budget.data.totalExpenses)}/mo expenses`}
              </p>
              <p className="profile-budget-date">
                Last saved {new Date(budget.updated_at).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
              </p>
            </div>
          </div>
        )}

        {/* Messages */}
        <div className="profile-section">
          <p className="profile-section-title">Messages</p>
          {messages.length > 0 ? (
            <div className="profile-messages">
              {messages.slice(0, 2).map(m => (
                <div key={m.id} className="profile-message-row">
                  <p className="profile-message-text">
                    {m.content.length > 80 ? m.content.slice(0, 80) + '…' : m.content}
                  </p>
                  <p className="profile-message-date">
                    {new Date(m.created_at).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
                  </p>
                </div>
              ))}
            </div>
          ) : (
            <p className="profile-no-messages">No messages yet.</p>
          )}
          {onOpenMessages && (
            <button className="profile-messages-btn" onClick={onOpenMessages}>
              {messages.length > 0 ? 'Open conversation' : 'Start a conversation'}
            </button>
          )}
        </div>

        <button className="profile-signout-btn" onClick={handleSignOut}>Sign out</button>
      </div>
    </div>
  )
}
