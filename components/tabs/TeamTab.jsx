'use client'

import { useState, useEffect } from 'react'
import { supabase } from '@/lib/supabase'
import { DRG_AGENTS } from '@/data/drgComments'

const AVATAR_COLORS = {
  ryan: '#0C1B2E', sarah: '#E5512A', mike: '#059669', jessica: '#7C3AED',
}

export default function TeamTab() {
  const [members, setMembers] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    supabase.from('team_members').select('*').order('sort_order')
      .then(({ data }) => {
        setMembers(data?.length ? data : null)
        setLoading(false)
      })
  }, [])

  // Fall back to static data if Supabase isn't set up yet
  const displayMembers = members || Object.entries(DRG_AGENTS).map(([key, a]) => ({
    agent_key: key, name: a.name, title: a.title,
    bio: '', fun_facts: [],
  }))

  return (
    <div className="team-tab">

      <div className="around-header">
        <p className="section-eyebrow">DRG</p>
        <h2 className="section-title">Our Team</h2>
      </div>

      <p className="team-intro">
        Meet the Downtown Resource Group agents who live and breathe Minneapolis real estate.
      </p>

      {loading ? (
        <p style={{ padding: '24px', color: 'var(--text-muted)', fontSize: 14 }}>Loading team…</p>
      ) : (
        <div className="team-grid">
          {displayMembers.map(m => {
            const facts = Array.isArray(m.fun_facts) ? m.fun_facts : []
            const color = AVATAR_COLORS[m.agent_key] || '#0C1B2E'
            const initials = m.name.split(' ').map(w => w[0]).join('').slice(0, 2).toUpperCase()

            return (
              <div key={m.id || m.agent_key} className="team-agent-card">
                {m.photo_url
                  ? <img src={m.photo_url} alt={m.name} className="team-agent-photo" />
                  : <div className="team-agent-avatar" style={{ background: color }}>{initials}</div>
                }
                <div className="team-agent-info">
                  <span className="team-agent-name">{m.name}</span>
                  <span className="team-agent-title">{m.title}</span>
                  {m.bio && <p className="team-agent-bio">{m.bio}</p>}
                  {facts.length > 0 && (
                    <div className="team-agent-facts">
                      {facts.map(f => (
                        <span key={f} className="team-fact-pill">{f}</span>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            )
          })}
        </div>
      )}

    </div>
  )
}
