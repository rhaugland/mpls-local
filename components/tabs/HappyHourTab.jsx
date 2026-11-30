'use client'

import { useState, useRef, useEffect } from 'react'
import { HAPPY_HOURS } from '@/data/happyhours'

const DAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday']
const DAYS_SHORT = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']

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

function FilterDropdown({ selectedDay, todayIndex, onChange, onClose }) {
  const ref = useRef(null)

  useEffect(() => {
    function handleClick(e) {
      if (ref.current && !ref.current.contains(e.target)) onClose()
    }
    document.addEventListener('mousedown', handleClick)
    document.addEventListener('touchstart', handleClick)
    return () => {
      document.removeEventListener('mousedown', handleClick)
      document.removeEventListener('touchstart', handleClick)
    }
  }, [onClose])

  return (
    <div className="filter-dropdown" ref={ref}>
      {DAYS.map((name, i) => (
        <button
          key={i}
          className={`filter-option${selectedDay === i ? ' selected' : ''}`}
          onClick={() => { onChange(i); onClose() }}
        >
          <span>{name}</span>
          <span className="filter-option-right">
            {i === todayIndex && <span className="filter-today-label">Today</span>}
            {selectedDay === i && (
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                <polyline points="20 6 9 17 4 12"/>
              </svg>
            )}
          </span>
        </button>
      ))}
    </div>
  )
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
  const [filterOpen, setFilterOpen] = useState(false)
  const isToday = selectedDay === todayIndex

  const barsOnDay = HAPPY_HOURS.filter(b => getSlotForDay(b.schedule, selectedDay))
  const activeNow = isToday ? barsOnDay.filter(b => isActiveNow(b.schedule)) : []
  const rest = isToday
    ? barsOnDay.filter(b => !isActiveNow(b.schedule))
    : [...barsOnDay]

  rest.sort((a, b) => {
    const aSlot = getSlotForDay(a.schedule, selectedDay)
    const bSlot = getSlotForDay(b.schedule, selectedDay)
    return (aSlot?.start || 0) - (bSlot?.start || 0)
  })

  const isFiltered = selectedDay !== todayIndex

  return (
    <div className="tab-content">
      <div className="tab-header">
        <div className="hh-title-row">
          <div>
            <div className="tab-title">Happy Hour</div>
            <div className="tab-subtitle">
              {isFiltered ? DAYS[selectedDay] : 'Today'} · {barsOnDay.length} spot{barsOnDay.length !== 1 ? 's' : ''}
              {isToday && activeNow.length > 0 ? ` · ${activeNow.length} active now` : ''}
            </div>
          </div>

          <div className="filter-wrap">
            <button
              className={`filter-btn${isFiltered ? ' filtered' : ''}`}
              onClick={() => setFilterOpen(o => !o)}
              aria-label="Filter by day"
            >
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <polygon points="22 3 2 3 10 12.46 10 19 14 21 14 12.46 22 3"/>
              </svg>
              {isFiltered && <span className="filter-day-label">{DAYS_SHORT[selectedDay]}</span>}
            </button>

            {filterOpen && (
              <FilterDropdown
                selectedDay={selectedDay}
                todayIndex={todayIndex}
                onChange={setSelectedDay}
                onClose={() => setFilterOpen(false)}
              />
            )}
          </div>
        </div>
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
              <div className="hh-group-label" style={{ marginTop: 10 }}>Later Today</div>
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
