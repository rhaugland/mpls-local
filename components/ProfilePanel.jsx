'use client'

import { useState, useEffect } from 'react'
import { useAuth } from '@/contexts/AuthContext'
import { supabase } from '@/lib/supabase'
import { BUILDINGS } from '@/data/buildings'

const CHECKLIST_ITEMS = [
  { id: 'research',   label: 'Research neighborhoods' },
  { id: 'budget',     label: 'Set a housing budget' },
  { id: 'tour',       label: 'Tour buildings' },
  { id: 'apply',      label: 'Submit a rental/purchase application' },
  { id: 'movers',     label: 'Book a moving company' },
  { id: 'utilities',  label: 'Set up utilities' },
  { id: 'address',    label: 'Update your address (USPS, bank, DMV)' },
  { id: 'insurance',  label: "Get renter's or homeowner's insurance" },
  { id: 'explore',    label: 'Explore your new neighborhood' },
  { id: 'neighbors',  label: 'Introduce yourself to neighbors' },
]

function fmt(n) {
  return n?.toLocaleString('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 }) ?? '$0'
}

const AGENT_NAMES = {
  team: 'DRG Team', ryan: 'Ryan H.', sarah: 'Sarah M.', mike: 'Mike T.', jessica: 'Jessica L.',
}

// ── Budget Edit Form ───────────────────────────────────────────────

function BudgetEditForm({ budget, onSave, onCancel }) {
  const [type,     setType]     = useState(budget.type)
  const [price,    setPrice]    = useState(budget.data.price    || 450000)
  const [downPct,  setDownPct]  = useState(budget.data.downPct  || 10)
  const [rate,     setRate]     = useState(budget.data.rate     || 6.9)
  const [term,     setTerm]     = useState(budget.data.term     || 30)
  const [income,   setIncome]   = useState(budget.data.income   || 5000)
  const [expenses, setExpenses] = useState(budget.data.totalExpenses || 1100)
  const [saving,   setSaving]   = useState(false)

  async function handleSave() {
    setSaving(true)
    const data = type === 'buy'
      ? { price, downPct, rate, term }
      : { income, totalExpenses: expenses }
    await supabase.from('saved_budgets').upsert({
      user_id:    budget.user_id,
      type,
      data,
      updated_at: new Date().toISOString(),
    }, { onConflict: 'user_id' })
    onSave({ ...budget, type, data, updated_at: new Date().toISOString() })
    setSaving(false)
  }

  return (
    <div className="budget-edit-form">
      <div className="budget-edit-type-toggle">
        {['buy', 'lease'].map(t => (
          <button
            key={t}
            className={`budget-edit-type-btn${type === t ? ' active' : ''}`}
            onClick={() => setType(t)}
          >
            {t === 'buy' ? 'Buying' : 'Leasing'}
          </button>
        ))}
      </div>

      {type === 'buy' ? (
        <>
          <div className="budget-edit-row">
            <label className="budget-edit-label">Home price</label>
            <div className="budget-edit-input-wrap">
              <span className="budget-edit-prefix">$</span>
              <input className="budget-edit-input" type="number" value={price}
                onChange={e => setPrice(+e.target.value || 0)} />
            </div>
          </div>
          <div className="budget-edit-row">
            <label className="budget-edit-label">Down payment</label>
            <div className="budget-edit-input-wrap">
              <input className="budget-edit-input" type="number" value={downPct}
                onChange={e => setDownPct(+e.target.value || 0)} />
              <span className="budget-edit-suffix">%</span>
            </div>
          </div>
          <div className="budget-edit-row">
            <label className="budget-edit-label">Interest rate</label>
            <div className="budget-edit-input-wrap">
              <input className="budget-edit-input" type="number" value={rate} step="0.1"
                onChange={e => setRate(+e.target.value || 0)} />
              <span className="budget-edit-suffix">%</span>
            </div>
          </div>
          <div className="budget-edit-row">
            <label className="budget-edit-label">Loan term</label>
            <div className="calc-seg" style={{ flex: 1 }}>
              {[30, 15].map(y => (
                <button key={y} className={`calc-seg-btn${term === y ? ' active' : ''}`} onClick={() => setTerm(y)}>
                  {y}-yr
                </button>
              ))}
            </div>
          </div>
        </>
      ) : (
        <>
          <div className="budget-edit-row">
            <label className="budget-edit-label">Monthly take-home</label>
            <div className="budget-edit-input-wrap">
              <span className="budget-edit-prefix">$</span>
              <input className="budget-edit-input" type="number" value={income}
                onChange={e => setIncome(+e.target.value || 0)} />
            </div>
          </div>
          <div className="budget-edit-row">
            <label className="budget-edit-label">Monthly expenses</label>
            <div className="budget-edit-input-wrap">
              <span className="budget-edit-prefix">$</span>
              <input className="budget-edit-input" type="number" value={expenses}
                onChange={e => setExpenses(+e.target.value || 0)} />
            </div>
          </div>
        </>
      )}

      <div className="budget-edit-actions">
        <button className="budget-edit-cancel" onClick={onCancel}>Cancel</button>
        <button className="budget-edit-save" onClick={handleSave} disabled={saving}>
          {saving ? 'Saving…' : 'Save'}
        </button>
      </div>
    </div>
  )
}

// ── ProfilePanel ───────────────────────────────────────────────────

export default function ProfilePanel({ onClose, onOpenMessages }) {
  const { user, profile, updateProfile, signOut } = useAuth()

  const [firstName,  setFirstName]  = useState(profile?.first_name || '')
  const [lastName,   setLastName]   = useState(profile?.last_name  || '')
  const [saving,     setSaving]     = useState(false)
  const [saveMsg,    setSaveMsg]    = useState('')
  const [messages,     setMessages]     = useState([])
  const [budget,       setBudget]       = useState(null)
  const [editBudget,   setEditBudget]   = useState(false)
  const [favBuildings, setFavBuildings] = useState([])
  const [checked,      setChecked]      = useState(new Set())

  useEffect(() => {
    if (!user) return
    supabase.from('messages').select('*').eq('user_id', user.id)
      .order('created_at', { ascending: false }).limit(50)
      .then(({ data }) => setMessages(data || []))
    supabase.from('saved_budgets').select('*').eq('user_id', user.id).single()
      .then(({ data }) => setBudget(data))
    supabase.from('saved_buildings').select('building_id').eq('user_id', user.id)
      .then(({ data }) => {
        if (data) {
          const ids = data.map(r => r.building_id)
          setFavBuildings(BUILDINGS.filter(b => ids.includes(b.id)))
        }
      })
    supabase.from('moving_checklist').select('checked').eq('user_id', user.id).single()
      .then(({ data }) => {
        if (data?.checked) setChecked(new Set(data.checked))
      })
  }, [user])

  async function toggleCheck(id) {
    const next = new Set(checked)
    if (next.has(id)) next.delete(id)
    else next.add(id)
    setChecked(next)
    await supabase.from('moving_checklist').upsert(
      { user_id: user.id, checked: [...next], updated_at: new Date().toISOString() },
      { onConflict: 'user_id' }
    )
  }

  async function removeFav(buildingId) {
    setFavBuildings(prev => prev.filter(b => b.id !== buildingId))
    await supabase.from('saved_buildings')
      .delete()
      .eq('user_id', user.id)
      .eq('building_id', buildingId)
  }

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

  // Group messages: one row per agent, latest message
  const conversations = Object.values(
    messages.reduce((acc, m) => {
      if (!acc[m.agent] || new Date(m.created_at) > new Date(acc[m.agent].created_at)) {
        acc[m.agent] = m
      }
      return acc
    }, {})
  ).sort((a, b) => new Date(b.created_at) - new Date(a.created_at))

  const initials     = (profile?.first_name?.[0] || user?.email?.[0] || '?').toUpperCase()
  const displayName  = [profile?.first_name, profile?.last_name].filter(Boolean).join(' ') || 'My Account'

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
            <div className="profile-section-header">
              <p className="profile-section-title">Saved Budget</p>
              {!editBudget && (
                <button className="profile-edit-link" onClick={() => setEditBudget(true)}>Edit</button>
              )}
            </div>

            {editBudget ? (
              <BudgetEditForm
                budget={budget}
                onSave={(updated) => { setBudget(updated); setEditBudget(false) }}
                onCancel={() => setEditBudget(false)}
              />
            ) : (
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
            )}
          </div>
        )}

        {/* Messages */}
        <div className="profile-section">
          <p className="profile-section-title">Messages</p>
          {conversations.length > 0 ? (
            <div className="profile-messages">
              {conversations.map(m => (
                <div key={m.agent} className="profile-message-row">
                  <div className="profile-message-info">
                    <p className="profile-message-agent">{AGENT_NAMES[m.agent] || 'DRG'}</p>
                    <p className="profile-message-text">
                      {m.content.length > 60 ? m.content.slice(0, 60) + '…' : m.content}
                    </p>
                  </div>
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
              {conversations.length > 0 ? 'Open conversation' : 'Start a conversation'}
            </button>
          )}
        </div>

        {/* Saved Buildings */}
        {favBuildings.length > 0 && (
          <div className="profile-section">
            <p className="profile-section-title">Saved Buildings</p>
            <div className="profile-favs-list">
              {favBuildings.map(b => (
                <div key={b.id} className="profile-fav-row">
                  <div className="profile-fav-info">
                    <p className="profile-fav-name">{b.name}</p>
                    <p className="profile-fav-addr">{b.address}</p>
                  </div>
                  <button className="profile-fav-remove" onClick={() => removeFav(b.id)} aria-label="Remove">
                    <svg width="13" height="13" viewBox="0 0 13 13" fill="none">
                      <path d="M2 2L11 11M11 2L2 11" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round"/>
                    </svg>
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Moving Checklist */}
        <div className="profile-section">
          <div className="profile-section-header">
            <p className="profile-section-title">Moving Checklist</p>
            <span className="profile-check-count">{checked.size}/{CHECKLIST_ITEMS.length}</span>
          </div>
          <div className="profile-checklist">
            {CHECKLIST_ITEMS.map(item => (
              <label key={item.id} className="profile-check-item">
                <input
                  type="checkbox"
                  className="profile-check-input"
                  checked={checked.has(item.id)}
                  onChange={() => toggleCheck(item.id)}
                />
                <span className={`profile-check-label${checked.has(item.id) ? ' done' : ''}`}>
                  {item.label}
                </span>
              </label>
            ))}
          </div>
        </div>

        <button className="profile-signout-btn" onClick={handleSignOut}>Sign out</button>
      </div>
    </div>
  )
}
