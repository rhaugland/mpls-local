'use client'

import { useState } from 'react'
import { supabase } from '@/lib/supabase'

export default function ProfileTab({ teamMember, onUpdate }) {
  const [name,     setName]     = useState(teamMember.name     || '')
  const [title,    setTitle]    = useState(teamMember.title    || '')
  const [bio,      setBio]      = useState(teamMember.bio      || '')
  const [factsStr, setFactsStr] = useState((teamMember.fun_facts || []).join(', '))
  const [saving,   setSaving]   = useState(false)
  const [msg,      setMsg]      = useState('')

  async function handleSave() {
    setSaving(true); setMsg('')
    const fun_facts = factsStr.split(',').map(s => s.trim()).filter(Boolean)
    const { data, error } = await supabase.from('team_members')
      .update({ name, title, bio, fun_facts, updated_at: new Date().toISOString() })
      .eq('id', teamMember.id)
      .select().single()
    if (!error && data) { onUpdate(data); setMsg('Saved!') }
    else setMsg('Error — try again.')
    setSaving(false)
    setTimeout(() => setMsg(''), 2500)
  }

  return (
    <div className="admin-panel">
      <p className="admin-panel-title">My Team Profile</p>
      <p className="admin-panel-sub">This is what appears in the Team tab for users.</p>

      <div className="admin-field">
        <label className="admin-label">Display name</label>
        <input className="admin-input" value={name} onChange={e => setName(e.target.value)} />
      </div>

      <div className="admin-field">
        <label className="admin-label">Title</label>
        <input className="admin-input" placeholder="e.g. Managing Broker" value={title} onChange={e => setTitle(e.target.value)} />
      </div>

      <div className="admin-field">
        <label className="admin-label">Bio</label>
        <textarea className="admin-textarea" rows={4} value={bio} onChange={e => setBio(e.target.value)} />
      </div>

      <div className="admin-field">
        <label className="admin-label">Fun facts</label>
        <p className="admin-field-hint">Comma-separated — e.g. Vikings fan, Dog dad, Home cook</p>
        <input className="admin-input" value={factsStr} onChange={e => setFactsStr(e.target.value)} />
      </div>

      <div className="admin-facts-preview">
        {factsStr.split(',').map(s => s.trim()).filter(Boolean).map(f => (
          <span key={f} className="team-fact-pill">{f}</span>
        ))}
      </div>

      <button className="admin-btn-primary" onClick={handleSave} disabled={saving}>
        {msg || (saving ? 'Saving…' : 'Save profile')}
      </button>
    </div>
  )
}
