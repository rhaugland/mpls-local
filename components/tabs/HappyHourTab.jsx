'use client'

import { useState, useEffect } from 'react'
import { HAPPY_HOURS } from '@/data/happyhours'

const DAY_NAMES = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']

function getNow() {
  const now = new Date()
  return { day: now.getDay(), hour: now.getHours() + now.getMinutes() / 60 }
}

function getActiveSlot(schedule) {
  const { day, hour } = getNow()
  return schedule.find(s => s.days.includes(day) && hour >= s.start && hour < s.end) || null
}

function getTodaySlot(schedule) {
  const { day } = getNow()
  return schedule.find(s => s.days.includes(day)) || null
}

function HappyHourCard({ bar }) {
  const [open, setOpen] = useState(false)
  const activeSlot = getActiveSlot(bar.schedule)
  const todaySlot = getTodaySlot(bar.schedule)
  const isActive = !!activeSlot

  return (
    <div className={`hh-card-new${isActive ? ' hh-active' : ''}`}>
      {/* Header row — always visible, tap to expand */}
      <button className="hh-card-header" onClick={() => setOpen(o => !o)}>
        <div className="hh-card-left">
          <div className="hh-card-name">{bar.name}</div>
          <div className="hh-card-sub">
            {isActive ? (
              <span className="hh-live-badge">Happy Hour Now</span>
            ) : todaySlot ? (
              <span className="hh-today-time">Today · {todaySlot.time}</span>
            ) : (
              <span className="hh-no-hh">No happy hour today</span>
            )}
            <span className="hh-neighborhood">{bar.neighborhood}</span>
          </div>
        </div>
        <div className="hh-card-right">
          <div className="hh-card-meta">
            <span className="hh-rating">★ {bar.rating}</span>
            <span className="hh-price">{bar.price}</span>
          </div>
          <div className={`hh-chevron${open ? ' open' : ''}`}>
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
              <polyline points="6 9 12 15 18 9"/>
            </svg>
          </div>
        </div>
      </button>

      {/* Expandable menu */}
      <div className={`hh-dropdown${open ? ' open' : ''}`}>
        <div className="hh-dropdown-inner">

          {/* Schedule */}
          <div className="hh-section">
            <div className="hh-section-label">Schedule</div>
            <div className="hh-schedule-list">
              {bar.schedule.map((s, i) => {
                const { day, hour } = getNow()
                const isNow = s.days.includes(day) && hour >= s.start && hour < s.end
                return (
                  <div key={i} className={`hh-schedule-row${isNow ? ' now' : ''}`}>
                    <span className="hh-sched-days">{s.label}</span>
                    <span className="hh-sched-time">{s.time}</span>
                    {isNow && <span className="hh-now-pill">now</span>}
                  </div>
                )
              })}
            </div>
          </div>

          {/* Drink specials */}
          {bar.drinks.length > 0 && (
            <div className="hh-section">
              <div className="hh-section-label">Drink Specials</div>
              <ul className="hh-specials-list">
                {bar.drinks.map((d, i) => <li key={i}>{d}</li>)}
              </ul>
            </div>
          )}

          {/* Food specials */}
          {bar.food.length > 0 && (
            <div className="hh-section">
              <div className="hh-section-label">Food Specials</div>
              <ul className="hh-specials-list">
                {bar.food.map((f, i) => <li key={i}>{f}</li>)}
              </ul>
            </div>
          )}

          {/* Directions */}
          <a
            href={bar.mapsUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="hh-directions-btn"
            onClick={e => e.stopPropagation()}
          >
            Get Directions
            <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
              <line x1="7" y1="17" x2="17" y2="7"/><polyline points="7 7 17 7 17 17"/>
            </svg>
          </a>
        </div>
      </div>
    </div>
  )
}

export default function HappyHourTab() {
  const { day, hour } = getNow()
  const activeNow = HAPPY_HOURS.filter(b => getActiveSlot(b.schedule))
  const todayLater = HAPPY_HOURS.filter(b => !getActiveSlot(b.schedule) && getTodaySlot(b.schedule))
  const noHHToday = HAPPY_HOURS.filter(b => !getTodaySlot(b.schedule))

  const todayName = DAY_NAMES[day]
  const timeStr = new Date().toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' })

  return (
    <div className="tab-content">
      <div className="tab-header">
        <div className="tab-title">Happy Hour</div>
        <div className="tab-subtitle">{todayName} · {timeStr} · {activeNow.length} active now</div>
      </div>

      <div className="card-list">
        {activeNow.length > 0 && (
          <>
            <div className="hh-group-label">Active Now</div>
            {activeNow.map(bar => <HappyHourCard key={bar.id} bar={bar} />)}
          </>
        )}

        {todayLater.length > 0 && (
          <>
            <div className="hh-group-label" style={{ marginTop: activeNow.length ? 16 : 0 }}>Later Today</div>
            {todayLater.map(bar => <HappyHourCard key={bar.id} bar={bar} />)}
          </>
        )}

        {noHHToday.length > 0 && (
          <>
            <div className="hh-group-label" style={{ marginTop: 16 }}>Other Days</div>
            {noHHToday.map(bar => <HappyHourCard key={bar.id} bar={bar} />)}
          </>
        )}
      </div>
    </div>
  )
}
