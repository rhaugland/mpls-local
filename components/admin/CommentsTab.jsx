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

      {/* Place cards grid */}
      <div className="dir-grid">
        {loading && Array.from({ length: 4 }).map((_, i) => (
          <div key={i} className="dir-card skeleton">
            <div className="dir-card-img skeleton-img" />
            <div className="dir-card-body">
              <div className="skeleton-line wide" />
              <div className="skeleton-line narrow" />
            </div>
          </div>
        ))}

        {!loading && places.length === 0 && (
          <p className="admin-empty">No places found.</p>
        )}

        {places.map((place, i) => {
          const isSelected = selected?.name === place.name
          return (
            <div key={i} className="cmt-card-wrap">
              <div
                className={`dir-card${isSelected ? ' cmt-card-selected' : ''}`}
                onClick={() => {
                  if (isSelected) { setSelected(null); setContent('') }
                  else { setSelected(place); setContent('') }
                }}
              >
                <div className="dir-card-img-wrap">
                  {place.image
                    ? <div className="dir-card-img" style={{ backgroundImage: `url(${place.image})` }} />
                    : <div className="dir-card-img dir-card-img-placeholder" />
                  }
                  <div className="dir-card-img-badges">
                    {place.isOpen === true  && <span className="badge-open">Open Now</span>}
                    {place.isOpen === false && <span className="badge-closed">Closed</span>}
                  </div>
                  {isSelected && (
                    <div className="cmt-card-check">
                      <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
                        <path d="M2.5 7l3 3 6-6" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                      </svg>
                    </div>
                  )}
                </div>
                <div className="dir-card-body">
                  <div className="dir-card-top">
                    <span className="dir-card-name">{place.name}</span>
                    {place.rating > 0 && (
                      <span className="dir-card-rating">★ {place.rating.toFixed(1)}</span>
                    )}
                  </div>
                  <div className="dir-card-meta">
                    {place.category && <span>{place.category}</span>}
                    {place.category && place.distance && <span className="meta-dot">·</span>}
                    {place.distance && <span>{place.distance}</span>}
                    {place.price && <><span className="meta-dot">·</span><span>{place.price}</span></>}
                  </div>
                </div>
              </div>

              {/* Comment form slides in below selected card */}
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
