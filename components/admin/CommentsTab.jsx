'use client'

import { useState, useEffect } from 'react'
import { supabase } from '@/lib/supabase'
import { NEIGHBORHOODS } from '@/data/neighborhoods'

const CATEGORIES = [
  { id: 'restaurants',   label: 'Restaurants'   },
  { id: 'coffee',        label: 'Coffee'         },
  { id: 'nightlife',     label: 'Nightlife'      },
  { id: 'entertainment', label: 'Entertainment'  },
  { id: 'shopping',      label: 'Shopping'       },
  { id: 'essentials',    label: 'Essentials'     },
]

// ── Add Comment view ───────────────────────────────────────────────

function AddCommentView({ teamMember, onSaved }) {
  const [nbhd,     setNbhd]     = useState(NEIGHBORHOODS[0])
  const [category, setCategory] = useState('restaurants')
  const [places,   setPlaces]   = useState([])
  const [loading,  setLoading]  = useState(false)
  const [selected, setSelected] = useState(null)
  const [content,  setContent]  = useState('')
  const [saving,   setSaving]   = useState(false)
  const [msg,      setMsg]      = useState('')

  useEffect(() => {
    setSelected(null)
    setContent('')
    setLoading(true)
    setPlaces([])
    fetch(`/api/directory?category=${category}&lat=${nbhd.coords.lat}&lng=${nbhd.coords.lng}`)
      .then(r => r.json())
      .then(data => { setPlaces(data.places || []); setLoading(false) })
      .catch(() => setLoading(false))
  }, [nbhd, category])

  async function handleSave() {
    if (!selected || !content.trim()) return
    setSaving(true)
    const { error } = await supabase.from('place_comments').insert({
      team_member_id: teamMember.id,
      agent_key:      teamMember.agent_key,
      place_name:     selected.name,
      content:        content.trim(),
    })
    if (!error) {
      setMsg('Comment saved!')
      setSelected(null)
      setContent('')
      onSaved()
    } else {
      setMsg('Error — try again.')
    }
    setSaving(false)
    setTimeout(() => setMsg(''), 2500)
  }

  return (
    <div className="cmt-add-view">

      {/* Neighborhood selector */}
      <div className="admin-field">
        <label className="admin-label">Neighborhood</label>
        <div className="cmt-nbhd-pills">
          {NEIGHBORHOODS.map(n => (
            <button
              key={n.id}
              className={`cmt-nbhd-pill${nbhd.id === n.id ? ' active' : ''}`}
              onClick={() => setNbhd(n)}
            >
              {n.name}
            </button>
          ))}
        </div>
      </div>

      {/* Category selector */}
      <div className="cmt-cat-strip">
        {CATEGORIES.map(cat => (
          <button
            key={cat.id}
            className={`cat-tab${category === cat.id ? ' active' : ''}`}
            onClick={() => setCategory(cat.id)}
          >
            {cat.label}
          </button>
        ))}
      </div>

      {/* Place list */}
      <div className="cmt-place-list">
        {loading && (
          <p className="admin-empty">Loading places…</p>
        )}
        {!loading && places.length === 0 && (
          <p className="admin-empty">No places found.</p>
        )}
        {places.map((place, i) => {
          const isSelected = selected?.name === place.name
          return (
            <div key={i}>
              <button
                className={`cmt-place-row${isSelected ? ' selected' : ''}`}
                onClick={() => {
                  if (isSelected) { setSelected(null); setContent('') }
                  else { setSelected(place); setContent('') }
                }}
              >
                <div className="cmt-place-info">
                  <span className="cmt-place-name">{place.name}</span>
                  <span className="cmt-place-meta">
                    {[place.category, place.distance, place.price].filter(Boolean).join(' · ')}
                  </span>
                </div>
                <div className="cmt-place-right">
                  {place.rating > 0 && (
                    <span className="cmt-place-rating">★ {place.rating.toFixed(1)}</span>
                  )}
                  {isSelected
                    ? <svg width="16" height="16" viewBox="0 0 16 16" fill="none"><path d="M3 8l4 4 6-6" stroke="var(--orange)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/></svg>
                    : <svg width="16" height="16" viewBox="0 0 16 16" fill="none"><path d="M6 4l4 4-4 4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/></svg>
                  }
                </div>
              </button>

              {/* Comment form slides in below selected place */}
              {isSelected && (
                <div className="cmt-inline-form">
                  <p className="cmt-inline-label">Your comment for <strong>{place.name}</strong></p>
                  <textarea
                    className="admin-textarea"
                    rows={3}
                    placeholder="What do you love about this place?"
                    value={content}
                    onChange={e => setContent(e.target.value)}
                    autoFocus
                  />
                  <button
                    className="admin-btn-primary"
                    onClick={handleSave}
                    disabled={saving || !content.trim()}
                  >
                    {msg || (saving ? 'Saving…' : 'Save comment')}
                  </button>
                </div>
              )}
            </div>
          )
        })}
      </div>

    </div>
  )
}

// ── My Comments view ───────────────────────────────────────────────

function MyCommentsView({ teamMember, refreshKey }) {
  const [comments, setComments] = useState([])
  const [editId,   setEditId]   = useState(null)
  const [editText, setEditText] = useState('')
  const [saving,   setSaving]   = useState(false)

  useEffect(() => { load() }, [teamMember.id, refreshKey])

  async function load() {
    const { data } = await supabase.from('place_comments')
      .select('*').eq('team_member_id', teamMember.id)
      .order('created_at', { ascending: false })
    setComments(data || [])
  }

  function startEdit(c) {
    setEditId(c.id)
    setEditText(c.content)
  }

  async function saveEdit(id) {
    if (!editText.trim()) return
    setSaving(true)
    const { data, error } = await supabase.from('place_comments')
      .update({ content: editText.trim() }).eq('id', id).select().single()
    if (!error && data) {
      setComments(prev => prev.map(c => c.id === id ? data : c))
      setEditId(null)
    }
    setSaving(false)
  }

  async function handleDelete(id) {
    await supabase.from('place_comments').delete().eq('id', id)
    setComments(prev => prev.filter(c => c.id !== id))
  }

  if (comments.length === 0) {
    return <p className="admin-empty" style={{ marginTop: 20 }}>No comments yet — add one in the Browse tab.</p>
  }

  return (
    <div className="cmt-mine-list">
      {comments.map(c => (
        <div key={c.id} className="admin-comment-row">
          <div className="admin-comment-body">
            <p className="admin-comment-place">{c.place_name}</p>
            {editId === c.id ? (
              <>
                <textarea
                  className="admin-textarea"
                  rows={3}
                  value={editText}
                  onChange={e => setEditText(e.target.value)}
                  autoFocus
                />
                <div className="cmt-edit-actions">
                  <button className="admin-btn-primary" style={{ flex: 1, marginTop: 0 }}
                    onClick={() => saveEdit(c.id)} disabled={saving || !editText.trim()}>
                    {saving ? 'Saving…' : 'Save'}
                  </button>
                  <button className="admin-btn-ghost" style={{ flex: 1, marginTop: 0 }}
                    onClick={() => setEditId(null)}>
                    Cancel
                  </button>
                </div>
              </>
            ) : (
              <>
                <p className="admin-comment-text">"{c.content}"</p>
                <p className="admin-comment-date">
                  {new Date(c.created_at).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
                </p>
              </>
            )}
          </div>
          {editId !== c.id && (
            <div className="cmt-row-actions">
              <button className="cmt-edit-btn" onClick={() => startEdit(c)}>Edit</button>
              <button className="admin-delete-btn" onClick={() => handleDelete(c.id)}>Delete</button>
            </div>
          )}
        </div>
      ))}
    </div>
  )
}

// ── Main tab ───────────────────────────────────────────────────────

export default function CommentsTab({ teamMember }) {
  const [subTab,      setSubTab]      = useState('add')
  const [refreshKey,  setRefreshKey]  = useState(0)

  return (
    <div className="admin-panel">
      <p className="admin-panel-title">Place Comments</p>
      <p className="admin-panel-sub">Your recommendations appear on place cards in the Nearby tab.</p>

      <div className="admin-subtabs">
        <button className={`admin-subtab${subTab === 'add'  ? ' active' : ''}`} onClick={() => setSubTab('add')}>
          Browse &amp; Add
        </button>
        <button className={`admin-subtab${subTab === 'mine' ? ' active' : ''}`} onClick={() => setSubTab('mine')}>
          My Comments
        </button>
      </div>

      {subTab === 'add'
        ? <AddCommentView teamMember={teamMember} onSaved={() => { setRefreshKey(k => k + 1); setSubTab('mine') }} />
        : <MyCommentsView teamMember={teamMember} refreshKey={refreshKey} />
      }
    </div>
  )
}
