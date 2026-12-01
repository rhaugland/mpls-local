'use client'

import { useState, useRef, useEffect } from 'react'
import { NEIGHBORHOODS } from '@/data/neighborhoods'
import HomeTab from '@/components/tabs/HomeTab'
import AroundTab from '@/components/tabs/AroundTab'
import BuildingsTab from '@/components/tabs/BuildingsTab'
import VibeTab from '@/components/tabs/VibeTab'
import BuyLeaseTab from '@/components/tabs/BuyLeaseTab'
import TeamTab from '@/components/tabs/TeamTab'
import MessageModal from '@/components/MessageModal'

// ── Icons ─────────────────────────────────────────────────────────

function IconHome({ active }) {
  return (
    <svg width="22" height="22" viewBox="0 0 22 22" fill="none" aria-hidden="true">
      <path d="M3 10.5L11 3L19 10.5V19H14.5V14H7.5V19H3V10.5Z" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round" fill={active ? 'currentColor' : 'none'} fillOpacity={active ? 0.15 : 0} />
    </svg>
  )
}

function IconNearby({ active }) {
  return (
    <svg width="22" height="22" viewBox="0 0 22 22" fill="none" aria-hidden="true">
      <circle cx="11" cy="9.5" r="3" stroke="currentColor" strokeWidth="1.6" fill={active ? 'currentColor' : 'none'} fillOpacity={active ? 0.2 : 0} />
      <path d="M11 3C7.69 3 5 5.69 5 9.5C5 14.25 11 20 11 20C11 20 17 14.25 17 9.5C17 5.69 14.31 3 11 3Z" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round" fill={active ? 'currentColor' : 'none'} fillOpacity={active ? 0.1 : 0} />
    </svg>
  )
}

function IconBuildings({ active }) {
  return (
    <svg width="22" height="22" viewBox="0 0 22 22" fill="none" aria-hidden="true">
      <rect x="2" y="5" width="10" height="15" rx="1" stroke="currentColor" strokeWidth="1.6" fill={active ? 'currentColor' : 'none'} fillOpacity={active ? 0.1 : 0} />
      <rect x="12" y="10" width="8" height="10" rx="1" stroke="currentColor" strokeWidth="1.6" fill={active ? 'currentColor' : 'none'} fillOpacity={active ? 0.1 : 0} />
      <line x1="5.5" y1="8.5" x2="8.5" y2="8.5" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" />
      <line x1="5.5" y1="11.5" x2="8.5" y2="11.5" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" />
      <line x1="5.5" y1="14.5" x2="8.5" y2="14.5" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" />
      <line x1="14.5" y1="13.5" x2="17.5" y2="13.5" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" />
      <line x1="14.5" y1="16.5" x2="17.5" y2="16.5" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" />
    </svg>
  )
}

function IconBuyLease({ active }) {
  return (
    <svg width="22" height="22" viewBox="0 0 22 22" fill="none" aria-hidden="true">
      <rect x="4" y="3" width="14" height="17" rx="1.5" stroke="currentColor" strokeWidth="1.6" fill={active ? 'currentColor' : 'none'} fillOpacity={active ? 0.08 : 0} />
      <line x1="7.5" y1="8" x2="14.5" y2="8" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" />
      <line x1="7.5" y1="11" x2="14.5" y2="11" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" />
      <line x1="7.5" y1="14" x2="11.5" y2="14" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" />
    </svg>
  )
}

function IconTeam({ active }) {
  return (
    <svg width="22" height="22" viewBox="0 0 22 22" fill="none" aria-hidden="true">
      <circle cx="8" cy="8" r="2.5" stroke="currentColor" strokeWidth="1.6" fill={active ? 'currentColor' : 'none'} fillOpacity={active ? 0.2 : 0} />
      <path d="M3 18c0-3 2.24-5 5-5" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
      <circle cx="14.5" cy="8" r="2.5" stroke="currentColor" strokeWidth="1.6" fill={active ? 'currentColor' : 'none'} fillOpacity={active ? 0.2 : 0} />
      <path d="M14.5 13c2.76 0 5 2 5 5" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
      <path d="M11 18c0-3 1.12-5 2.5-5" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeDasharray="2 1.5" />
    </svg>
  )
}

// ── Context Dropdown ──────────────────────────────────────────────

function ContextDropdown({ context, onChange }) {
  const [open, setOpen] = useState(false)
  const ref = useRef(null)

  useEffect(() => {
    function handler(e) {
      if (ref.current && !ref.current.contains(e.target)) setOpen(false)
    }
    document.addEventListener('mousedown', handler)
    return () => document.removeEventListener('mousedown', handler)
  }, [])

  const label = context.type === 'drg'
    ? 'DRG'
    : context.intent === 'buy'   ? `${context.label} · Buy`
    : context.intent === 'lease' ? `${context.label} · Lease`
    : context.label

  return (
    <div className="ctx-dd" ref={ref}>
      <button className="ctx-dd-btn" onClick={() => setOpen(o => !o)}>
        <span>{label}</span>
        <svg width="12" height="12" viewBox="0 0 12 12" fill="none"
          style={{ transform: open ? 'rotate(180deg)' : 'rotate(0deg)', transition: 'transform 0.2s', flexShrink: 0 }}
        >
          <path d="M2 4L6 8L10 4" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </button>

      {open && (
        <div className="ctx-dd-menu">
          {/* DRG */}
          <button
            className={`ctx-dd-item drg-item${context.type === 'drg' ? ' active' : ''}`}
            onClick={() => { onChange({ type: 'drg', id: 'drg', label: 'DRG' }); setOpen(false) }}
          >
            DRG
          </button>

          {/* Neighborhoods with Buy / Lease intent pills */}
          {NEIGHBORHOODS.map(n => {
            const opt = { type: 'neighborhood', id: n.id, label: n.name, nbhd: n }
            const isSelected = context.type === 'neighborhood' && context.id === n.id
            return (
              <div key={n.id} className={`ctx-dd-nbhd-row${isSelected ? ' selected' : ''}`}>
                <button
                  className="ctx-dd-nbhd-name"
                  onClick={() => { onChange({ ...opt, intent: null }); setOpen(false) }}
                >
                  {n.name}
                </button>
                <div className="ctx-dd-intent-pills">
                  <button
                    className={`ctx-dd-intent-pill${isSelected && context.intent === 'buy' ? ' active' : ''}`}
                    onClick={() => { onChange({ ...opt, intent: 'buy' }); setOpen(false) }}
                  >
                    Buy
                  </button>
                  <button
                    className={`ctx-dd-intent-pill${isSelected && context.intent === 'lease' ? ' active' : ''}`}
                    onClick={() => { onChange({ ...opt, intent: 'lease' }); setOpen(false) }}
                  >
                    Lease
                  </button>
                </div>
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}

// ── Tab configs ───────────────────────────────────────────────────

const DRG_TABS = [
  { id: 'home',     label: 'Home',      Icon: IconHome     },
  { id: 'buylease', label: 'Buy/Lease', Icon: IconBuyLease },
  { id: 'team',     label: 'Team',      Icon: IconTeam     },
]

const NBHD_TABS = [
  { id: 'home',      label: 'Home',      Icon: IconHome      },
  { id: 'nearby',    label: 'Nearby',    Icon: IconNearby    },
  { id: 'buildings', label: 'Buildings', Icon: IconBuildings },
]

// ── AppShell ──────────────────────────────────────────────────────

export default function AppShell() {
  const [context, setContext]     = useState({ type: 'drg', id: 'drg', label: 'DRG' })
  const [tab, setTab]             = useState('home')
  const [showMessage, setShowMessage] = useState(false)

  function handleContextChange(opt) {
    setContext(opt)
    setTab('home')
  }

  const tabs = context.type === 'drg' ? DRG_TABS : NBHD_TABS
  const nbhd   = context.type === 'neighborhood' ? context.nbhd   : null
  const intent = context.type === 'neighborhood' ? context.intent : null

  return (
    <div className="app-shell">

      <header className="drg-header">
        <div className="drg-logo">
          <div className="drg-logo-box">DRG</div>
          <div className="drg-logo-label">
            <span>DOWNTOWN</span>
            <span>DIRECTORY</span>
          </div>
        </div>
        <div className="drg-header-right">
          <button className="drg-msg-btn" onClick={() => setShowMessage(true)} aria-label="Message DRG">
            <svg width="17" height="17" viewBox="0 0 17 17" fill="none" aria-hidden="true">
              <path d="M2 15L15 2L8.5 15L7.5 9.5L2 15Z" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round" />
              <path d="M7.5 9.5L15 2" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
            </svg>
          </button>
          <ContextDropdown context={context} onChange={handleContextChange} />
        </div>
      </header>

      <main className="tab-content">
        {context.type === 'drg' && tab === 'home'      && <HomeTab />}
        {context.type === 'drg' && tab === 'buylease'  && <BuyLeaseTab />}
        {context.type === 'drg' && tab === 'team'      && <TeamTab />}
        {context.type === 'neighborhood' && tab === 'home'      && <VibeTab nbhd={nbhd} />}
        {context.type === 'neighborhood' && tab === 'nearby'    && <AroundTab nbhd={nbhd} />}
        {context.type === 'neighborhood' && tab === 'buildings' && <BuildingsTab nbhd={nbhd} intent={intent} />}
      </main>

      <nav className="bottom-nav">
        {tabs.map(({ id, label, Icon }) => (
          <button
            key={id}
            className={`bottom-nav-btn${tab === id ? ' active' : ''}`}
            onClick={() => setTab(id)}
          >
            <Icon active={tab === id} />
            <span>{label}</span>
          </button>
        ))}
      </nav>

      {showMessage && <MessageModal onClose={() => setShowMessage(false)} />}

    </div>
  )
}
