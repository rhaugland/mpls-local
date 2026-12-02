'use client'

import { useState, useEffect } from 'react'
import { supabase } from '@/lib/supabase'

function formatDate(ts) {
  return new Date(ts).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })
}

// ── Editor ─────────────────────────────────────────────────────────

const WORD_LIMIT = 300

function wordCount(text) {
  return text.trim() ? text.trim().split(/\s+/).length : 0
}

function ArticleEditor({ teamMember, article, onSave, onCancel }) {
  const [title,       setTitle]       = useState(article?.title || '')
  const [body,        setBody]        = useState(article?.body  || '')
  const [saving,      setSaving]      = useState(false)
  const [err,         setErr]         = useState('')
  const [aiPrompt,    setAiPrompt]    = useState('')
  const [aiOpen,      setAiOpen]      = useState(false)
  const [generating,  setGenerating]  = useState(false)
  const [aiErr,       setAiErr]       = useState('')

  const words      = wordCount(body)
  const overLimit  = words > WORD_LIMIT

  function handleBodyChange(e) {
    const val   = e.target.value
    const count = wordCount(val)
    if (count > WORD_LIMIT) {
      // allow edit but clamp on save — just warn, don't block typing
    }
    setBody(val)
  }

  async function handleGenerate() {
    if (!aiPrompt.trim()) return
    setGenerating(true); setAiErr('')
    const res = await fetch('/api/generate-article', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ prompt: aiPrompt, authorName: teamMember.name }),
    })
    const data = await res.json()
    if (data.error || !data.title) {
      setAiErr('Could not generate — try again.'); setGenerating(false); return
    }
    setTitle(data.title)
    setBody(data.body)
    setAiOpen(false)
    setAiPrompt('')
    setGenerating(false)
  }

  async function save(publish) {
    if (!title.trim()) { setErr('Title is required.'); return }
    if (!body.trim())  { setErr('Article body is required.'); return }
    if (overLimit)     { setErr(`Please trim to ${WORD_LIMIT} words (currently ${words}).`); return }
    setSaving(true); setErr('')

    const payload = {
      team_member_id: teamMember.id,
      title: title.trim(),
      body: body.trim(),
      updated_at: new Date().toISOString(),
    }

    if (publish !== undefined) {
      payload.published = publish
      if (publish && !article?.published_at) payload.published_at = new Date().toISOString()
    }

    let error, data
    if (article?.id) {
      ;({ error } = await supabase.from('articles').update(payload).eq('id', article.id))
      data = { ...article, ...payload }
    } else {
      const res = await supabase.from('articles').insert({ ...payload, published: publish || false }).select().single()
      error = res.error
      data  = res.data || { ...payload, published: publish || false, id: crypto.randomUUID(), created_at: new Date().toISOString() }
    }

    setSaving(false)
    if (error) { setErr('Could not save — try again.'); return }
    onSave(data)
  }

  const isPublished = article?.published

  return (
    <div className="art-editor">
      <div className="art-editor-header">
        <button className="admin-back-btn" onClick={onCancel}>
          <svg width="9" height="15" viewBox="0 0 9 15" fill="none">
            <path d="M7.5 1.5L1.5 7.5L7.5 13.5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
          </svg>
          Articles
        </button>
        <span className="art-editor-label">{article?.id ? 'Edit Article' : 'New Article'}</span>
      </div>

      <div className="art-editor-body">

        {/* AI Assist */}
        <button className="art-ai-btn" onClick={() => { setAiOpen(o => !o); setAiErr('') }}>
          <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
            <path d="M7 1l1.5 3.5L12 6l-3.5 1.5L7 11l-1.5-3.5L2 6l3.5-1.5L7 1Z" stroke="currentColor" strokeWidth="1.3" strokeLinejoin="round"/>
          </svg>
          AI Assist
        </button>

        {aiOpen && (
          <div className="art-ai-panel">
            <p className="art-ai-label">What do you want to write about?</p>
            <textarea
              className="admin-textarea"
              rows={3}
              placeholder="e.g. Why the North Loop is the best neighborhood for young professionals…"
              value={aiPrompt}
              onChange={e => setAiPrompt(e.target.value)}
            />
            {aiErr && <p className="admin-error" style={{ marginTop: 6 }}>{aiErr}</p>}
            <button
              className="admin-btn-primary"
              style={{ marginTop: 10 }}
              onClick={handleGenerate}
              disabled={generating || !aiPrompt.trim()}
            >
              {generating ? 'Writing…' : 'Generate article'}
            </button>
          </div>
        )}

        <div className="admin-field">
          <label className="admin-label">Title</label>
          <input
            className="admin-input"
            placeholder="Article title…"
            value={title}
            onChange={e => setTitle(e.target.value)}
          />
        </div>

        <div className="admin-field">
          <div className="art-body-label-row">
            <label className="admin-label">Body</label>
            <span className={`art-word-count${overLimit ? ' over' : ''}`}>
              {words} / {WORD_LIMIT} words
            </span>
          </div>
          <textarea
            className="admin-textarea art-body-textarea"
            placeholder="Write your article here…"
            value={body}
            onChange={handleBodyChange}
            rows={14}
          />
        </div>

        {err && <p className="admin-error">{err}</p>}

        <div className="art-editor-actions">
          {isPublished ? (
            <>
              <button className="admin-btn-primary" onClick={() => save(undefined)} disabled={saving || overLimit}>
                {saving ? 'Saving…' : 'Save Changes'}
              </button>
              <button className="admin-btn-ghost art-draft-btn" onClick={() => save(false)} disabled={saving}>
                Unpublish
              </button>
            </>
          ) : (
            <>
              <button className="admin-btn-primary" onClick={() => save(true)} disabled={saving || overLimit}>
                {saving ? 'Publishing…' : 'Publish'}
              </button>
              <button className="admin-btn-ghost art-draft-btn" onClick={() => save(false)} disabled={saving}>
                {saving ? 'Saving…' : 'Save Draft'}
              </button>
            </>
          )}
        </div>
      </div>
    </div>
  )
}

// ── ArticlesTab ─────────────────────────────────────────────────────

export default function ArticlesTab({ teamMember }) {
  const [articles,  setArticles]  = useState([])
  const [loading,   setLoading]   = useState(true)
  const [editing,   setEditing]   = useState(null)   // null = list, 'new' = new, article obj = edit

  useEffect(() => { load() }, [teamMember.id])

  async function load() {
    setLoading(true)
    const { data } = await supabase.from('articles')
      .select('*')
      .eq('team_member_id', teamMember.id)
      .order('updated_at', { ascending: false })
    setArticles(data || [])
    setLoading(false)
  }

  async function handleDelete(id) {
    await supabase.from('articles').delete().eq('id', id)
    setArticles(prev => prev.filter(a => a.id !== id))
  }

  function handleSave(saved) {
    setArticles(prev => {
      const idx = prev.findIndex(a => a.id === saved.id)
      if (idx >= 0) {
        const next = [...prev]; next[idx] = saved; return next
      }
      return [saved, ...prev]
    })
    setEditing(null)
  }

  if (editing !== null) {
    return (
      <ArticleEditor
        teamMember={teamMember}
        article={editing === 'new' ? null : editing}
        onSave={handleSave}
        onCancel={() => setEditing(null)}
      />
    )
  }

  return (
    <div className="admin-panel">
      <div className="art-list-header">
        <div>
          <p className="admin-panel-title">Articles</p>
          <p className="admin-panel-sub">Write and publish articles for the Resources tab.</p>
        </div>
        <button className="art-new-btn" onClick={() => setEditing('new')}>
          <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
            <path d="M7 1v12M1 7h12" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/>
          </svg>
          New
        </button>
      </div>

      {loading && <p className="admin-empty">Loading…</p>}

      {!loading && articles.length === 0 && (
        <p className="admin-empty">No articles yet — tap New to write your first.</p>
      )}

      <div className="art-list">
        {articles.map(a => (
          <div key={a.id} className="art-row">
            <div className="art-row-main" onClick={() => setEditing(a)}>
              <div className="art-row-top">
                <span className="art-row-title">{a.title}</span>
                <span className={`art-status-badge${a.published ? ' published' : ''}`}>
                  {a.published ? 'Published' : 'Draft'}
                </span>
              </div>
              <p className="art-row-date">
                {a.published ? `Published ${formatDate(a.published_at)}` : `Updated ${formatDate(a.updated_at)}`}
              </p>
            </div>
            <button
              className="art-delete-btn"
              onClick={() => handleDelete(a.id)}
              aria-label="Delete article"
            >
              <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
                <path d="M2 3.5h10M5 3.5V2h4v1.5M5.5 6v5M8.5 6v5M3 3.5l.7 8.5h6.6L11 3.5" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round"/>
              </svg>
            </button>
          </div>
        ))}
      </div>
    </div>
  )
}
