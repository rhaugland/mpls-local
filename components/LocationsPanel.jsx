'use client'

import { useState } from 'react'

const COLOR_PALETTE = ['#2563eb', '#16a34a', '#ea580c', '#7c3aed', '#db2777', '#0891b2', '#d97706']
const QUICK_NAMES  = ['Home', 'Work', 'Gym', 'School']

export default function LocationsPanel({ locations, onUpdate, onClose }) {
  const [showForm, setShowForm] = useState(locations.length === 0)
  const [name,    setName]    = useState('')
  const [address, setAddress] = useState('')
  const [adding,  setAdding]  = useState(false)
  const [error,   setError]   = useState('')

  async function handleAdd() {
    if (!name.trim() || !address.trim()) return
    setAdding(true)
    setError('')
    try {
      const q   = encodeURIComponent(`${address.trim()}, MN, USA`)
      const res = await fetch(
        `https://nominatim.openstreetmap.org/search?q=${q}&format=json&limit=1`,
        { headers: { 'User-Agent': 'DRG-Downtown-Directory/1.0' } }
      )
      const data = await res.json()
      if (!data?.length) {
        setError('Address not found — try a full street address.')
        setAdding(false)
        return
      }
      const newLoc = {
        id:      Date.now().toString(),
        name:    name.trim(),
        address: data[0].display_name.split(',').slice(0, 2).join(',').trim(),
        lat:     +data[0].lat,
        lng:     +data[0].lon,
        color:   COLOR_PALETTE[locations.length % COLOR_PALETTE.length],
      }
      const updated = [...locations, newLoc]
      localStorage.setItem('drg_locations', JSON.stringify(updated))
      onUpdate(updated)
      setName('')
      setAddress('')
      setShowForm(false)
    } catch {
      setError('Could not find that address — try again.')
    }
    setAdding(false)
  }

  function remove(id) {
    const updated = locations.filter(l => l.id !== id)
    localStorage.setItem('drg_locations', JSON.stringify(updated))
    onUpdate(updated)
  }

  return (
    <div className="msg-overlay" onClick={e => { if (e.target === e.currentTarget) onClose() }}>
      <div className="msg-sheet">
        <div className="msg-handle" />

        <div className="profile-header">
          <div className="profile-header-left">
            <div>
              <p className="msg-title">My Locations</p>
              <p className="msg-subtitle">Distances shown in each neighborhood.</p>
            </div>
          </div>
          <button className="msg-close-btn" onClick={onClose}>
            <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
              <path d="M2 2L12 12M12 2L2 12" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round"/>
            </svg>
          </button>
        </div>

        <div className="locs-body">
          {/* Saved list */}
          {locations.length > 0 && (
            <div className="locs-list">
              {locations.map(loc => (
                <div key={loc.id} className="locs-row">
                  <div className="locs-dot" style={{ background: loc.color }} />
                  <div className="locs-info">
                    <p className="locs-name">{loc.name}</p>
                    <p className="locs-addr">{loc.address}</p>
                  </div>
                  <button className="locs-remove" onClick={() => remove(loc.id)} aria-label="Remove">
                    <svg width="13" height="13" viewBox="0 0 13 13" fill="none">
                      <path d="M2 2L11 11M11 2L2 11" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round"/>
                    </svg>
                  </button>
                </div>
              ))}
            </div>
          )}

          {/* Add form */}
          {!showForm ? (
            <button className="locs-add-trigger" onClick={() => setShowForm(true)}>
              <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
                <path d="M7 1v12M1 7h12" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round"/>
              </svg>
              Add a location
            </button>
          ) : (
            <div className="locs-form">
              <p className="locs-form-label">New location</p>

              <div className="locs-quick-row">
                {QUICK_NAMES.map(n => (
                  <button
                    key={n}
                    className={`locs-quick-btn${name === n ? ' active' : ''}`}
                    onClick={() => setName(n)}
                  >
                    {n}
                  </button>
                ))}
              </div>

              <div className="msg-field">
                <label className="msg-label">Label</label>
                <input
                  className="msg-input"
                  type="text"
                  placeholder="e.g. Home"
                  value={name}
                  onChange={e => setName(e.target.value)}
                />
              </div>
              <div className="msg-field">
                <label className="msg-label">Address</label>
                <input
                  className="msg-input"
                  type="text"
                  placeholder="e.g. 100 Washington Ave S"
                  value={address}
                  onChange={e => setAddress(e.target.value)}
                  onKeyDown={e => e.key === 'Enter' && !adding && handleAdd()}
                />
              </div>

              {error && <p className="locs-error">{error}</p>}

              <div className="locs-form-actions">
                <button
                  className="locs-cancel-btn"
                  onClick={() => { setShowForm(false); setError('') }}
                >
                  Cancel
                </button>
                <button
                  className="locs-save-btn"
                  onClick={handleAdd}
                  disabled={!name.trim() || !address.trim() || adding}
                >
                  {adding ? 'Saving…' : 'Save'}
                </button>
              </div>
            </div>
          )}
        </div>

      </div>
    </div>
  )
}
