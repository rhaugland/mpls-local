'use client'

import { useState } from 'react'
import { HAPPY_HOURS } from '@/data/happyhours'

const DAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']

function getNow() {
  const now = new Date()
  return { day: now.getDay(), hour: now.getHours() + now.getMinutes() / 60 }
}

function getSlotForDay(schedule, day) {
  return schedule.find(s => s.days.includes(day)) || null
}

function isActiveNow(schedule) {
  const { day, hour } = getNow()
  const slot = getSlotForDay(schedule, day)
  return slot ? hour >= slot.start && hour < slot.end : false
}

function HappyHourCard({ bar, selectedDay, isToday }) {
  const [open, setOpen] = useState(false)
  const slot = getSlotForDay(bar.schedule, selectedDay)
  const active = isToday && isActiveNow(bar.schedule)

  if (!slot) return null

  return (
    <div className={`hh-card-new${active ? ' hh-active' : ''}`}>
      <button className="hh-card-header" onClick={() => setOpen(o => !o)}>
        <div className="hh-card-left">
          <div className="hh-card-name">{bar.name}</div>
          <div className="hh-card-sub">
            {active ? (
              <span className="hh-live-badge">Happy Hour Now</span>
            ) : (
              <span className="hh-today-time">{slot.time}</span>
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

      <div className={`hh-dropdown${open ? ' open' : ''}`}>
        <div className="hh-dropdown-inner">
          <div className="hh-section">
            <div className="hh-section-label">Full Schedule</div>
            <div className="hh-schedule-list">
              {bar.schedule.map((s, i) => {
                const { day, hour } = getNow()
                const isNow = isToday && s.days.includes(day) && hour >= s.start && hour < s.end
                const isSelected = s.days.includes(selectedDay)
                return (
                  <div key={i} className={`hh-schedule-row${isNow ? ' now' : isSelected ? ' selected-day' : ''}`}>
                    <span className="hh-sched-days">{s.label}</span>
                    <span className="hh-sched-time">{s.time}</span>
                    {isNow && <span className="hh-now-pill">now</span>}
                  </div>
                )
              })}
            </div>
          </div>

          {bar.drinks.length > 0 && (
            <div className="hh-section">
              <div className="hh-section-label">Drink Specials</div>
              <ul className="hh-specials-list">
                {bar.drinks.map((d, i) => <li key={i}>{d}</li>)}
              </ul>
            </div>
          )}

          {bar.food.length > 0 && (
            <div className="hh-section">
              <div className="hh-section-label">Food Specials</div>
              <ul className="hh-specials-list">
                {bar.food.map((f, i) => <li key={i}>{f}</li>)}
              </ul>
            </div>
          )}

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
  const todayIndex = getNow().day
  const [selectedDay, setSelectedDay] = useState(todayIndex)
  const isToday = selectedDay === todayIndex

  const barsOnDay = HAPPY_HOURS.filter(b => getSlotForDay(b.schedule, selectedDay))

  const activeNow = isToday ? barsOnDay.filter(b => isActiveNow(b.schedule)) : []
  const rest = isToday
    ? barsOnDay.filter(b => !isActiveNow(b.schedule))
    : barsOnDay

  // Sort rest by start time for the selected day
  rest.sort((a, b) => {
    const aSlot = getSlotForDay(a.schedule, selectedDay)
    const bSlot = getSlotForDay(b.schedule, selectedDay)
    return (aSlot?.start || 0) - (bSlot?.start || 0)
  })

  return (
    <div className="tab-content">
      <div className="tab-header">
        <div className="tab-title">Happy Hour</div>
        <div className="tab-subtitle">
          {barsOnDay.length} spot{barsOnDay.length !== 1 ? 's' : ''} on {DAYS[selectedDay]}
          {isToday && activeNow.length > 0 ? ` · ${activeNow.length} active now` : ''}
        </div>
      </div>

      {/* Day selector */}
      <div className="day-selector">
        {DAYS.map((label, i) => (
          <button
            key={i}
            className={`day-btn${selectedDay === i ? ' active' : ''}${i === todayIndex ? ' today' : ''}`}
            onClick={() => setSelectedDay(i)}
          >
            {label}
            {i === todayIndex && <span className="today-dot" />}
          </button>
        ))}
      </div>

      <div className="card-list">
        {barsOnDay.length === 0 && (
          <div className="hh-empty-day">No happy hours on {DAYS[selectedDay]}</div>
        )}

        {activeNow.length > 0 && (
          <>
            <div className="hh-group-label">Active Now</div>
            {activeNow.map(bar => (
              <HappyHourCard key={bar.id} bar={bar} selectedDay={selectedDay} isToday={isToday} />
            ))}
          </>
        )}

        {rest.length > 0 && (
          <>
            {activeNow.length > 0 && (
              <div className="hh-group-label" style={{ marginTop: 10 }}>
                {isToday ? 'Later Today' : DAYS[selectedDay]}
              </div>
            )}
            {rest.map(bar => (
              <HappyHourCard key={bar.id} bar={bar} selectedDay={selectedDay} isToday={isToday} />
            ))}
          </>
        )}
      </div>
    </div>
  )
}
