'use client'

import { useState, useEffect } from 'react'
import { LoadingState, ErrorState, EmptyState } from '@/components/StateViews'

export default function EventsTab({ location, locating }) {
  const [events, setEvents] = useState([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)

  useEffect(() => {
    if (!location) return
    setLoading(true)
    setError(null)
    fetch(`/api/events?lat=${location.lat}&lng=${location.lng}`)
      .then(r => r.json())
      .then(data => {
        if (data.error) setError(data.error)
        else setEvents(data.events || [])
        setLoading(false)
      })
      .catch(() => { setError('Failed to fetch events'); setLoading(false) })
  }, [location])

  if (locating || loading) return <LoadingState label="Finding events near you..." />
  if (error) return <ErrorState message={error} />
  if (!events.length) return (
    <EmptyState
      message="No events found nearby."
      tip="Add TICKETMASTER_API_KEY to .env.local to load real events"
    />
  )

  return (
    <div className="tab-content">
      <div className="tab-header">
        <div className="tab-title">Events Near You</div>
        <div className="tab-subtitle">{events.length} upcoming in Minneapolis</div>
      </div>
      <div className="card-list">
        {events.map((event, i) => (
          <a
            key={i}
            href={event.url}
            target="_blank"
            rel="noopener noreferrer"
            className="event-card"
          >
            {event.image && (
              <div className="card-image" style={{ backgroundImage: `url(${event.image})` }} />
            )}
            <div className="card-body">
              {event.category && <span className="card-tag">{event.category}</span>}
              <div className="card-title">{event.name}</div>
              <div className="card-meta">
                <span>{event.date}</span>
                {event.time && <span>at {event.time}</span>}
                {event.venue && <span>· {event.venue}</span>}
              </div>
              {event.price && <div className="card-price">{event.price}</div>}
            </div>
          </a>
        ))}
      </div>
    </div>
  )
}
