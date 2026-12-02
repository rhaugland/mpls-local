'use client'

import { useState, useRef, useEffect } from 'react'
import { NEIGHBORHOODS } from '@/data/neighborhoods'
import { useAuth } from '@/contexts/AuthContext'
import HomeTab from '@/components/tabs/HomeTab'
import AroundTab from '@/components/tabs/AroundTab'
import BuildingsTab from '@/components/tabs/BuildingsTab'
import VibeTab from '@/components/tabs/VibeTab'
import BuyLeaseTab from '@/components/tabs/BuyLeaseTab'
import TeamTab from '@/components/tabs/TeamTab'
import MNTab from '@/components/tabs/MNTab'
import ResourcesTab from '@/components/tabs/ResourcesTab'
import QuizTab from '@/components/tabs/QuizTab'
import CommuteTab from '@/components/tabs/CommuteTab'
import MessageModal from '@/components/MessageModal'
import MessagesPanel from '@/components/MessagesPanel'
import AuthModal from '@/components/AuthModal'
import ProfilePanel from '@/components/ProfilePanel'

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

function IconResources({ active }) {
  return (
    <svg width="22" height="22" viewBox="0 0 22 22" fill="none" aria-hidden="true">
      <rect x="3" y="2" width="16" height="18" rx="2" stroke="currentColor" strokeWidth="1.6"
        fill={active ? 'currentColor' : 'none'} fillOpacity={active ? 0.08 : 0} />
      <path d="M7 7h8M7 11h8M7 15h5" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" />
    </svg>
  )
}

function IconQuiz({ active }) {
  return (
    <svg width="22" height="22" viewBox="0 0 22 22" fill="none" aria-hidden="true">
      <circle cx="11" cy="11" r="8" stroke="currentColor" strokeWidth="1.6"
        fill={active ? 'currentColor' : 'none'} fillOpacity={active ? 0.1 : 0}/>
      <path d="M8.5 8.5a2.5 2.5 0 0 1 5 0c0 1.5-2.5 2-2.5 3.5" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round"/>
      <circle cx="11" cy="15" r="0.9" fill="currentColor"/>
    </svg>
  )
}

function IconCommute({ active }) {
  return (
    <svg width="22" height="22" viewBox="0 0 22 22" fill="none" aria-hidden="true">
      <circle cx="4.5" cy="17" r="2" stroke="currentColor" strokeWidth="1.5"
        fill={active ? 'currentColor' : 'none'} fillOpacity={active ? 0.2 : 0}/>
      <circle cx="17.5" cy="5" r="2" stroke="currentColor" strokeWidth="1.5"
        fill={active ? 'currentColor' : 'none'} fillOpacity={active ? 0.2 : 0}/>
      <path d="M4.5 15V10a6 6 0 0 1 6-6h1" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round"/>
      <path d="M17.5 7v5a6 6 0 0 1-6 6h-1" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round"/>
      <path d="M13.5 2l4 3-4 3" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
    </svg>
  )
}

function IconMN({ active }) {
  return (
    <svg width="22" height="22" viewBox="0 0 22 22" fill="none" aria-hidden="true">
      <path d="M4 5h4l1-2 2 3 1-1.5L14 7h4l-1 5 1 1-3 4H9L6 13l1-1-3-7Z"
        stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round"
        fill={active ? 'currentColor' : 'none'} fillOpacity={active ? 0.15 : 0} />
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

  const hasNeighborhood = context.type === 'neighborhood'

  return (
    <div className="ctx-dd" ref={ref}>
      <button className="ctx-dd-btn ctx-dd-btn-icon" onClick={() => setOpen(o => !o)} aria-label="Switch neighborhood">
        <svg width="18" height="18" viewBox="0 0 18 18" fill="none" aria-hidden="true">
          <rect x="1" y="5" width="9" height="11" rx="1" stroke="currentColor" strokeWidth="1.4"/>
          <rect x="10" y="8" width="7" height="8" rx="1" stroke="currentColor" strokeWidth="1.4"/>
          <line x1="3.5" y1="8" x2="7.5" y2="8" stroke="currentColor" strokeWidth="1.1" strokeLinecap="round"/>
          <line x1="3.5" y1="11" x2="7.5" y2="11" stroke="currentColor" strokeWidth="1.1" strokeLinecap="round"/>
          <line x1="3.5" y1="14" x2="7.5" y2="14" stroke="currentColor" strokeWidth="1.1" strokeLinecap="round"/>
          <line x1="12" y1="11" x2="15" y2="11" stroke="currentColor" strokeWidth="1.1" strokeLinecap="round"/>
          <line x1="12" y1="14" x2="15" y2="14" stroke="currentColor" strokeWidth="1.1" strokeLinecap="round"/>
        </svg>
        {hasNeighborhood && <span className="ctx-dd-active-dot" />}
        <svg width="10" height="10" viewBox="0 0 10 10" fill="none"
          style={{ transform: open ? 'rotate(180deg)' : 'rotate(0deg)', transition: 'transform 0.2s', flexShrink: 0 }}
        >
          <path d="M2 3.5L5 6.5L8 3.5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
        </svg>
      </button>

      {open && (
        <div className="ctx-dd-menu">
          <button
            className={`ctx-dd-item drg-item${context.type === 'drg' ? ' active' : ''}`}
            onClick={() => { onChange({ type: 'drg', id: 'drg', label: 'DRG' }); setOpen(false) }}
          >
            DRG
          </button>
          <button
            className={`ctx-dd-item mn-item${context.type === 'mn' ? ' active' : ''}`}
            onClick={() => { onChange({ type: 'mn', id: 'mn', label: 'Explore MN' }); setOpen(false) }}
          >
            Explore MN
          </button>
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
  { id: 'home',      label: 'Home',      Icon: IconHome      },
  { id: 'quiz',      label: 'Find Yours', Icon: IconQuiz     },
  { id: 'buylease',  label: 'Buy/Lease', Icon: IconBuyLease  },
  { id: 'team',      label: 'Team',      Icon: IconTeam      },
  { id: 'resources', label: 'Resources', Icon: IconResources },
]

const NBHD_TABS = [
  { id: 'home',      label: 'Home',      Icon: IconHome      },
  { id: 'nearby',    label: 'Nearby',    Icon: IconNearby    },
  { id: 'buildings', label: 'Buildings', Icon: IconBuildings },
  { id: 'commute',   label: 'Commute',   Icon: IconCommute   },
]

const MN_TABS = [
  { id: 'mn', label: 'Explore MN', Icon: IconMN },
]

// ── AppShell ──────────────────────────────────────────────────────

export default function AppShell() {
  const { user, profile } = useAuth()
  const [context,     setContext]     = useState({ type: 'drg', id: 'drg', label: 'DRG' })

  useEffect(() => {
    fetch('/api/track', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ path: '/' }) }).catch(() => {})
  }, [])
  const [tab,         setTab]         = useState('home')
  const [showMessage,  setShowMessage]  = useState(false)
  const [showMessages, setShowMessages] = useState(false)
  const [initialAgent, setInitialAgent] = useState(null)
  const [showAuth,     setShowAuth]     = useState(false)

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' })
  }, [tab, context.id])

  function handleContextChange(opt) {
    setContext(opt)
    setTab('home')
  }

  const tabs   = context.type === 'drg' ? DRG_TABS : context.type === 'mn' ? MN_TABS : NBHD_TABS
  const nbhd   = context.type === 'neighborhood' ? context.nbhd   : null
  const intent = context.type === 'neighborhood' ? context.intent : null

  // Person button — shows initials when logged in
  const userInitial = profile?.first_name?.[0] || user?.email?.[0] || null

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
          <button className="drg-msg-btn" onClick={() => user ? setShowMessages(true) : setShowMessage(true)} aria-label="Message DRG">
            <svg width="17" height="17" viewBox="0 0 17 17" fill="none" aria-hidden="true">
              <path d="M2 2h13a1 1 0 0 1 1 1v8a1 1 0 0 1-1 1H6l-4 3V3a1 1 0 0 1 1-1Z" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round"/>
            </svg>
          </button>
          <button
            className={`drg-auth-btn${userInitial ? ' signed-in' : ''}`}
            onClick={() => setShowAuth(true)}
            aria-label={user ? 'My account' : 'Sign in'}
          >
            {userInitial ? (
              <span className="drg-auth-initials">{userInitial.toUpperCase()}</span>
            ) : (
              <svg width="17" height="17" viewBox="0 0 17 17" fill="none" aria-hidden="true">
                <circle cx="8.5" cy="5.5" r="2.8" stroke="currentColor" strokeWidth="1.4"/>
                <path d="M2 15c0-3.59 2.91-6.5 6.5-6.5S15 11.41 15 15" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round"/>
              </svg>
            )}
          </button>
          <ContextDropdown context={context} onChange={handleContextChange} />
        </div>
      </header>

      <main className="tab-content">
        {context.type === 'drg' && tab === 'home'      && <HomeTab />}
        {context.type === 'drg' && tab === 'quiz'      && <QuizTab />}
        {context.type === 'drg' && tab === 'buylease'  && <BuyLeaseTab />}
        {context.type === 'drg' && tab === 'team'      && <TeamTab />}
        {context.type === 'drg' && tab === 'resources' && <ResourcesTab />}
        {context.type === 'neighborhood' && tab === 'home'      && <VibeTab nbhd={nbhd} />}
        {context.type === 'neighborhood' && tab === 'nearby'    && <AroundTab nbhd={nbhd} />}
        {context.type === 'neighborhood' && tab === 'buildings' && <BuildingsTab nbhd={nbhd} intent={intent} />}
        {context.type === 'neighborhood' && tab === 'commute'   && <CommuteTab nbhd={nbhd} />}
        {context.type === 'mn' && <MNTab />}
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

      {showMessage && (
        <MessageModal
          onClose={() => setShowMessage(false)}
          onSent={(agent) => { setInitialAgent(agent); setShowMessage(false); setShowMessages(true) }}
          onSignIn={() => { setShowMessage(false); setShowAuth(true) }}
        />
      )}
      {showMessages && (
        <MessagesPanel
          onClose={() => { setShowMessages(false); setInitialAgent(null) }}
          onNewMessage={() => { setShowMessages(false); setShowMessage(true) }}
          initialAgent={initialAgent}
        />
      )}
      {showAuth && (
        user
          ? <ProfilePanel
              onClose={() => setShowAuth(false)}
              onOpenMessages={() => { setShowAuth(false); setShowMessages(true) }}
            />
          : <AuthModal onClose={() => setShowAuth(false)} />
      )}

    </div>
  )
}
