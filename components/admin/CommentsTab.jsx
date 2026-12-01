'use client'

import { useState, useEffect } from 'react'
import { supabase } from '@/lib/supabase'

export default function CommentsTab({ teamMember }) {
  const [comments,   setComments]   = useState([])
  const [placeName,  setPlaceName]  = useState('')
  const [content,    setContent]    = useState('')
  const [saving,     setSaving]     = useState(false)
  const [msg,        setMsg]        = useState('')

  useEffect(() => { load() }, [teamMember.id])

  async function load() {
    const { data } = await supabase.from('place_comments')
      .select('*').eq('team_member_id', teamMember.id)
      .order('created_at', { ascending: false })
    setComments(data || [])
  }

  async function handleAdd() {
    if (!placeName.trim() || !content.trim()) return
    setSaving(true)
    const { error } = await supabase.from('place_comments').insert({
      team_member_id: teamMember.id,
      place_name:     placeName.trim(),
      content:        content.trim(),
    })
    if (!error) {
      setPlaceName(''); setContent('')
      setMsg('Added!'); load()
    } else {
      setMsg('Error — try again.')
    }
    setSaving(false)
    setTimeout(() => setMsg(''), 2500)
  }

  async function handleDelete(id) {
    await supabase.from('place_comments').delete().eq('id', id)
    setComments(prev => prev.filter(c => c.id !== id))
  }

  return (
    <div className="admin-panel">
      <p className="admin-panel-title">Place Comments</p>
      <p className="admin-panel-sub">Your recommendations appear on place cards in the Nearby tab.</p>

      <div className="admin-comment-form">
        <div className="admin-field">
          <label className="admin-label">Place name</label>
          <input
            className="admin-input"
            placeholder="e.g. Bar La Grassa"
            value={placeName}
            onChange={e => setPlaceName(e.target.value)}
          />
        </div>
        <div className="admin-field">
          <label className="admin-label">Your comment</label>
          <textarea
            className="admin-textarea"
            rows={3}
            placeholder="What do you love about this place?"
            value={content}
            onChange={e => setContent(e.target.value)}
          />
        </div>
        <button
          className="admin-btn-primary"
          onClick={handleAdd}
          disabled={saving || !placeName.trim() || !content.trim()}
        >
          {msg || (saving ? 'Adding…' : 'Add comment')}
        </button>
      </div>

      <div className="admin-comments-list">
        <p className="admin-comments-heading">Your comments ({comments.length})</p>
        {comments.length === 0 && <p className="admin-empty">No comments yet.</p>}
        {comments.map(c => (
          <div key={c.id} className="admin-comment-row">
            <div className="admin-comment-body">
              <p className="admin-comment-place">{c.place_name}</p>
              <p className="admin-comment-text">{c.content}</p>
              <p className="admin-comment-date">
                {new Date(c.created_at).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
              </p>
            </div>
            <button className="admin-delete-btn" onClick={() => handleDelete(c.id)}>Delete</button>
          </div>
        ))}
      </div>
    </div>
  )
}
