'use client'

import { useState, useEffect } from 'react'
import { supabase } from '@/lib/supabase'

function formatDate(ts) {
  return new Date(ts).toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' })
}

function authorInitial(name) {
  return (name || 'D')[0].toUpperCase()
}

// ── Article Reader ──────────────────────────────────────────────────

function ArticleReader({ article, onClose }) {
  const authorName = article.team_members?.name || 'DRG'
  const authorPhoto = article.team_members?.photo_url || null

  return (
    <div className="res-reader-overlay" onClick={e => { if (e.target === e.currentTarget) onClose() }}>
      <div className="res-reader-sheet">
        <div className="msg-handle" />
        <div className="res-reader-header">
          <button className="res-close-btn" onClick={onClose}>
            <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
              <path d="M2 2L12 12M12 2L2 12" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round"/>
            </svg>
          </button>
        </div>

        <div className="res-reader-body">
          <h1 className="res-reader-title">{article.title}</h1>
          <div className="res-reader-byline">
            {authorPhoto
              ? <img src={authorPhoto} alt={authorName} className="res-author-photo" />
              : <div className="res-author-avatar">{authorInitial(authorName)}</div>
            }
            <div className="res-byline-text">
              <span className="res-author-name">{authorName}</span>
              <span className="res-author-date">{formatDate(article.published_at)}</span>
            </div>
          </div>
          <div className="res-reader-text">
            {article.body.split('\n').filter(Boolean).map((para, i) => (
              <p key={i}>{para}</p>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}

// ── ResourcesTab ────────────────────────────────────────────────────

export default function ResourcesTab() {
  const [articles, setArticles] = useState([])
  const [loading,  setLoading]  = useState(true)
  const [reading,  setReading]  = useState(null)

  useEffect(() => {
    supabase.from('articles')
      .select('*, team_members(name, photo_url)')
      .eq('published', true)
      .order('published_at', { ascending: false })
      .then(({ data }) => {
        setArticles(data || [])
        setLoading(false)
      })
  }, [])

  return (
    <div className="res-tab">
      <div className="around-header">
        <p className="section-eyebrow">DRG</p>
        <h2 className="section-title">Resources</h2>
      </div>

      <p className="mn-intro">
        Insights, guides, and market updates from the DRG team.
      </p>

      {loading && <p className="admin-empty" style={{ padding: '20px' }}>Loading…</p>}

      {!loading && articles.length === 0 && (
        <p className="admin-empty" style={{ padding: '20px' }}>No articles published yet — check back soon.</p>
      )}

      <div className="res-grid">
        {articles.map(article => {
          const authorName  = article.team_members?.name  || 'DRG'
          const authorPhoto = article.team_members?.photo_url || null
          const preview = article.body.slice(0, 100).replace(/\n/g, ' ') + (article.body.length > 100 ? '…' : '')

          return (
            <button key={article.id} className="res-card" onClick={() => setReading(article)}>
              <div className="res-card-body">
                <p className="res-card-title">{article.title}</p>
                <p className="res-card-preview">{preview}</p>
              </div>
              <div className="res-card-footer">
                <div className="res-card-author">
                  {authorPhoto
                    ? <img src={authorPhoto} alt={authorName} className="res-author-photo-sm" />
                    : <div className="res-author-avatar-sm">{authorInitial(authorName)}</div>
                  }
                  <span className="res-card-author-name">{authorName}</span>
                </div>
                <span className="res-card-date">{formatDate(article.published_at)}</span>
              </div>
            </button>
          )
        })}
      </div>

      {reading && (
        <ArticleReader article={reading} onClose={() => setReading(null)} />
      )}
    </div>
  )
}
