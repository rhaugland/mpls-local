'use client'

import { useState, useRef } from 'react'
import { supabase } from '@/lib/supabase'

export default function ProfileTab({ teamMember, onUpdate }) {
  const [name,      setName]      = useState(teamMember.name     || '')
  const [title,     setTitle]     = useState(teamMember.title    || '')
  const [bio,       setBio]       = useState(teamMember.bio      || '')
  const [factsStr,  setFactsStr]  = useState((teamMember.fun_facts || []).join(', '))
  const [saving,    setSaving]    = useState(false)
  const [msg,       setMsg]       = useState('')
  const [photoMsg,  setPhotoMsg]  = useState('')
  const [photoUrl,  setPhotoUrl]  = useState(teamMember.photo_url || '')
  const [uploading, setUploading] = useState(false)
  const fileRef = useRef(null)

  const initials = name.split(' ').map(w => w[0]).join('').slice(0, 2).toUpperCase() || '?'

  async function handlePhotoChange(e) {
    const file = e.target.files?.[0]
    if (!file) return
    setUploading(true); setPhotoMsg('')
    const ext  = file.name.split('.').pop()
    // unique path per upload so the browser never serves a cached image
    const path = `${teamMember.id}_${Date.now()}.${ext}`
    const { error: upErr } = await supabase.storage.from('team-photos')
      .upload(path, file, { upsert: true })
    if (upErr) { setPhotoMsg('Upload failed — try again.'); setUploading(false); return }
    const { data: { publicUrl } } = supabase.storage.from('team-photos').getPublicUrl(path)
    const { error: dbErr } = await supabase.from('team_members')
      .update({ photo_url: publicUrl }).eq('id', teamMember.id)
    if (dbErr) { setPhotoMsg('Could not save photo.'); setUploading(false); return }
    setPhotoUrl(publicUrl)
    onUpdate({ ...teamMember, photo_url: publicUrl })
    setPhotoMsg('Saved!')
    setUploading(false)
    setTimeout(() => setPhotoMsg(''), 2500)
  }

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

      <div className="admin-photo-section">
        <div className="admin-photo-preview" onClick={() => fileRef.current?.click()}>
          {photoUrl
            ? <img src={photoUrl} alt={name} className="admin-photo-img" />
            : <span className="admin-photo-initials">{initials}</span>
          }
          <div className="admin-photo-overlay">
            {uploading ? 'Uploading…' : 'Change photo'}
          </div>
        </div>
        <input ref={fileRef} type="file" accept="image/*" style={{ display: 'none' }}
          onChange={handlePhotoChange} />
        <p className="admin-field-hint" style={{ textAlign: 'center', marginTop: 8 }}>
          {photoMsg || 'Tap to upload a profile photo'}
        </p>
      </div>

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
