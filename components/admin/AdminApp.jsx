'use client'

import { useState } from 'react'
import { useAuth } from '@/contexts/AuthContext'
import ProfileTab   from '@/components/admin/ProfileTab'
import MessagesTab  from '@/components/admin/MessagesTab'
import CommentsTab  from '@/components/admin/CommentsTab'

const TABS = [
  { id: 'profile',  label: 'My Profile' },
  { id: 'messages', label: 'Messages'   },
  { id: 'comments', label: 'Comments'   },
]

export default function AdminApp({ teamMember, onUpdateMember }) {
  const { signOut } = useAuth()
  const [tab, setTab] = useState('messages')

  return (
    <div className="admin-shell">

      <header className="admin-header">
        <div className="admin-header-left">
          <div className="drg-logo-box" style={{ fontSize: 13 }}>DRG</div>
          <span className="admin-header-label">Team Portal</span>
        </div>
        <div className="admin-header-right">
          <div className="admin-me-avatar">{teamMember.name[0]}</div>
          <span className="admin-me-name">{teamMember.name}</span>
          <button className="admin-signout-btn" onClick={signOut}>Sign out</button>
        </div>
      </header>

      <nav className="admin-tabs">
        {TABS.map(t => (
          <button
            key={t.id}
            className={`admin-tab-btn${tab === t.id ? ' active' : ''}`}
            onClick={() => setTab(t.id)}
          >
            {t.label}
          </button>
        ))}
      </nav>

      <main className="admin-main">
        {tab === 'profile'  && <ProfileTab  teamMember={teamMember} onUpdate={onUpdateMember} />}
        {tab === 'messages' && <MessagesTab teamMember={teamMember} />}
        {tab === 'comments' && <CommentsTab teamMember={teamMember} />}
      </main>

    </div>
  )
}
