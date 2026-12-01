'use client'

import { useState } from 'react'
import Header from '@/components/Header'
import HomeTab from '@/components/tabs/HomeTab'
import AroundTab from '@/components/tabs/AroundTab'
import ScoresTab from '@/components/tabs/ScoresTab'
import BuildingsTab from '@/components/tabs/BuildingsTab'

function IconHome({ active }) {
  return (
    <svg width="22" height="22" viewBox="0 0 22 22" fill="none" aria-hidden="true">
      <path
        d="M3 10.5L11 3L19 10.5V19H14.5V14H7.5V19H3V10.5Z"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinejoin="round"
        fill={active ? 'currentColor' : 'none'}
        fillOpacity={active ? 0.15 : 0}
      />
    </svg>
  )
}

function IconNearby({ active }) {
  return (
    <svg width="22" height="22" viewBox="0 0 22 22" fill="none" aria-hidden="true">
      <circle cx="11" cy="9.5" r="3" stroke="currentColor" strokeWidth="1.6" fill={active ? 'currentColor' : 'none'} fillOpacity={active ? 0.2 : 0} />
      <path
        d="M11 3C7.69 3 5 5.69 5 9.5C5 14.25 11 20 11 20C11 20 17 14.25 17 9.5C17 5.69 14.31 3 11 3Z"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinejoin="round"
        fill={active ? 'currentColor' : 'none'}
        fillOpacity={active ? 0.1 : 0}
      />
    </svg>
  )
}

function IconScores({ active }) {
  return (
    <svg width="22" height="22" viewBox="0 0 22 22" fill="none" aria-hidden="true">
      <rect x="3" y="13" width="4" height="6" rx="1" stroke="currentColor" strokeWidth="1.6" fill={active ? 'currentColor' : 'none'} fillOpacity={active ? 0.2 : 0} />
      <rect x="9" y="9" width="4" height="10" rx="1" stroke="currentColor" strokeWidth="1.6" fill={active ? 'currentColor' : 'none'} fillOpacity={active ? 0.2 : 0} />
      <rect x="15" y="4" width="4" height="15" rx="1" stroke="currentColor" strokeWidth="1.6" fill={active ? 'currentColor' : 'none'} fillOpacity={active ? 0.2 : 0} />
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

const TABS = [
  { id: 'home',      label: 'Home',      Icon: IconHome },
  { id: 'nearby',    label: 'Nearby',    Icon: IconNearby },
  { id: 'scores',    label: 'Scores',    Icon: IconScores },
  { id: 'buildings', label: 'Buildings', Icon: IconBuildings },
]

export default function AppShell() {
  const [tab, setTab] = useState('home')

  return (
    <div className="app-shell">
      <Header />
      <main className="tab-content">
        {tab === 'home'      && <HomeTab />}
        {tab === 'nearby'    && <AroundTab />}
        {tab === 'scores'    && <ScoresTab />}
        {tab === 'buildings' && <BuildingsTab />}
      </main>
      <nav className="bottom-nav">
        {TABS.map(({ id, label, Icon }) => (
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
    </div>
  )
}
