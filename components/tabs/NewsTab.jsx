'use client'

import { useState, useEffect } from 'react'
import { LoadingState, ErrorState, EmptyState } from '@/components/StateViews'

function timeAgo(dateStr) {
  if (!dateStr) return ''
  const diff = Math.floor((Date.now() - new Date(dateStr)) / 1000)
  if (diff < 60) return 'just now'
  if (diff < 3600) return `${Math.floor(diff / 60)}m ago`
  if (diff < 86400) return `${Math.floor(diff / 3600)}h ago`
  if (diff < 172800) return 'yesterday'
  return new Date(dateStr).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })
}

export default function NewsTab() {
  const [articles, setArticles] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  useEffect(() => {
    fetch('/api/news')
      .then(r => r.json())
      .then(data => {
        if (data.error) setError(data.error)
        else setArticles(data.articles || [])
        setLoading(false)
      })
      .catch(() => { setError('Failed to fetch news'); setLoading(false) })
  }, [])

  if (loading) return <LoadingState label="Loading Minneapolis news..." />
  if (error) return <ErrorState message={error} />
  if (!articles.length) return <EmptyState message="No articles found." />

  return (
    <div className="tab-content">
      <div className="tab-header">
        <div className="tab-title">Minneapolis Today</div>
        <div className="tab-subtitle">{articles.length} stories from local sources</div>
      </div>
      <div className="card-list">
        {articles.map((article, i) => (
          <a
            key={i}
            href={article.link}
            target="_blank"
            rel="noopener noreferrer"
            className="news-card"
          >
            {article.image ? (
              <div className="news-thumb" style={{ backgroundImage: `url(${article.image})` }} />
            ) : (
              <div className="news-no-image">📰</div>
            )}
            <div className="news-body">
              <div className="news-source">{article.source}</div>
              <div className="news-title">{article.title}</div>
              <div className="news-time">{timeAgo(article.pubDate)}</div>
            </div>
          </a>
        ))}
      </div>
    </div>
  )
}
