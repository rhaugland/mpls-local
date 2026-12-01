'use client'

import { useState } from 'react'
import { useAuth } from '@/contexts/AuthContext'
import ProfileTab  from '@/components/admin/ProfileTab'
import MessagesTab from '@/components/admin/MessagesTab'
import CommentsTab from '@/components/admin/CommentsTab'

function IconMessages({ active }) {
  return (
    <svg width="22" height="22" viewBox="0 0 22 22" fill="none" aria-hidden="true">
      <path d="M4 4h14a1 1 0 0 1 1 1v9a1 1 0 0 1-1 1H7l-4 3V5a1 1 0 0 1 1-1Z"
        stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round"
        fill={active ? 'currentColor' : 'none'} fillOpacity={active ? 0.12 : 0} />
    </svg>
  )
}

function IconProfile({ active }) {
  return (
    <svg width="22" height="22" viewBox="0 0 22 22" fill="none" aria-hidden="true">
      <circle cx="11" cy="8" r="3" stroke="currentColor" strokeWidth="1.6"
        fill={active ? 'currentColor' : 'none'} fillOpacity={active ? 0.2 : 0} />
      <path d="M4 19c0-3.87 3.13-7 7-7s7 3.13 7 7" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
    </svg>
  )
}

function IconComments({ active }) {
  return (
    <svg width="22" height="22" viewBox="0 0 22 22" fill="none" aria-hidden="true">
      <circle cx="11" cy="11" r="8" stroke="currentColor" strokeWidth="1.6"
        fill={active ? 'currentColor' : 'none'} fillOpacity={active ? 0.1 : 0} />
      <path d="M7.5 10h7M7.5 13h4.5" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" />
    </svg>
  )
}

const TABS = [
  { id: 'messages', label: 'Messages', Icon: IconMessages },
  { id: 'profile',  label: 'Profile',  Icon: IconProfile  },
  { id: 'comments', label: 'Comments', Icon: IconComments  },
]

export default function AdminApp({ teamMember, onUpdateMember }) {
  const { signOut } = useAuth()
  const [tab, setTab] = useState('messages')

  const initials = teamMember.name.split(' ').map(w => w[0]).join('').slice(0, 2).toUpperCase()

  return (
    <div className="app-shell">

      <header className="drg-header">
        <div className="drg-logo">
          <div className="drg-logo-box">DRG</div>
          <div className="drg-logo-label">
            <span>TEAM</span>
            <span>PORTAL</span>
          </div>
        </div>
        <div className="drg-header-right">
          <div className="admin-me-chip">
            {teamMember.photo_url
              ? <img src={teamMember.photo_url} alt={teamMember.name} className="admin-me-photo" />
              : <span className="admin-me-initials">{initials}</span>
            }
          </div>
          <button className="drg-auth-btn" onClick={signOut} aria-label="Sign out">
            <svg width="15" height="15" viewBox="0 0 15 15" fill="none" aria-hidden="true">
              <path d="M5 7.5h8M10 5l3 2.5L10 10M6 3H2v9h4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
            </svg>
          </button>
        </div>
      </header>

      <main className="tab-content">
        {tab === 'messages' && <MessagesTab teamMember={teamMember} />}
        {tab === 'profile'  && <ProfileTab  teamMember={teamMember} onUpdate={onUpdateMember} />}
        {tab === 'comments' && <CommentsTab teamMember={teamMember} />}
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
