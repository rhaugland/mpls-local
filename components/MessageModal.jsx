'use client'

import { useState, useEffect } from 'react'
import { useAuth } from '@/contexts/AuthContext'
import { supabase } from '@/lib/supabase'

export default function MessageModal({ onClose, onSent, onSignIn }) {
  const { user, profile } = useAuth()
  const [agents,  setAgents]  = useState([{ id: 'team', name: 'Any agent' }])
  const [agent,   setAgent]   = useState('team')
  const [name,    setName]    = useState('')
  const [email,   setEmail]   = useState('')
  const [message, setMessage] = useState('')
  const [status,  setStatus]  = useState('idle') // idle | sending | sent | error

  // Load team members from Supabase
  useEffect(() => {
    supabase.from('team_members').select('id, name, agent_key').order('sort_order')
      .then(({ data }) => {
        if (data?.length) {
          const pills = data.map(m => {
            const parts = m.name.trim().split(' ')
            const label = parts.length >= 2
              ? `${parts[0]} ${parts[parts.length - 1][0]}.`
              : parts[0]
            return { id: m.agent_key, name: label }
          })
          setAgents([{ id: 'team', name: 'Any agent' }, ...pills])
        }
      })
  }, [])

  useEffect(() => {
    if (profile?.first_name || profile?.last_name) {
      setName([profile.first_name, profile.last_name].filter(Boolean).join(' '))
    }
    if (user?.email) setEmail(user.email)
  }, [user, profile])

  async function handleSend() {
    if (!name.trim() || !message.trim()) return
    setStatus('sending')
    try {
      const res = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, email, message, agent }),
      })
      if (!res.ok) throw new Error()
      if (user) {
        const { error: insertErr } = await supabase.from('messages').insert({
          user_id:   user.id,
          content:   message,
          direction: 'outbound',
          agent,
        })
        // If direction column doesn't exist yet, retry without it
        if (insertErr) {
          await supabase.from('messages').insert({
            user_id: user.id,
            content: message,
            agent,
          })
        }
      }
      if (onSent) { onSent(agent); return }
      setStatus('sent')
    } catch {
      setStatus('error')
    }
  }

  const canSend = name.trim().length > 0 && message.trim().length > 0

  return (
    <div className="msg-overlay" onClick={e => { if (e.target === e.currentTarget) onClose() }}>
      <div className="msg-sheet">

        <div className="msg-handle" />

        <div className="msg-header">
          <div>
            <p className="msg-title">Message DRG</p>
            <p className="msg-subtitle">We'll reply to you directly</p>
          </div>
          <button className="msg-close-btn" onClick={onClose}>
            <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
              <path d="M2 2L12 12M12 2L2 12" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round"/>
            </svg>
          </button>
        </div>

        {!user ? (
          <div className="msg-signin-gate">
            <p className="msg-signin-title">Sign in to send a message</p>
            <p className="msg-signin-text">Create a free account to message the DRG team and track your conversation.</p>
            <button className="msg-send-btn" onClick={onSignIn}>Sign in / Create account</button>
          </div>
        ) : status === 'sent' ? (
          <div className="msg-success">
            <div className="msg-success-icon">
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
                <path d="M5 13L9 17L19 7" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
              </svg>
            </div>
            <p className="msg-success-title">Message sent!</p>
            <p className="msg-success-text">We'll be in touch soon — expect a reply within one business day.</p>
            <button className="msg-send-btn" onClick={onClose}>Done</button>
          </div>
        ) : (
          <>
            <div className="msg-field">
              <label className="msg-label">Who do you want to reach?</label>
              <div className="msg-agent-pills">
                {agents.map(a => (
                  <button
                    key={a.id}
                    className={`msg-agent-pill${agent === a.id ? ' active' : ''}`}
                    onClick={() => setAgent(a.id)}
                  >
                    {a.name}
                  </button>
                ))}
              </div>
            </div>

            <div className="msg-field">
              <label className="msg-label">Your name</label>
              <input
                type="text"
                className="msg-input"
                placeholder="First and last name"
                value={name}
                onChange={e => setName(e.target.value)}
              />
            </div>

            <div className="msg-field">
              <label className="msg-label">Email (so we can reply)</label>
              <input
                type="email"
                className="msg-input"
                placeholder="you@example.com"
                value={email}
                onChange={e => setEmail(e.target.value)}
              />
            </div>

            <div className="msg-field">
              <label className="msg-label">Message</label>
              <textarea
                className="msg-textarea"
                placeholder="What can we help you with?"
                rows={4}
                value={message}
                onChange={e => setMessage(e.target.value)}
              />
            </div>

            {status === 'error' && (
              <p className="msg-error">Something went wrong — please try again.</p>
            )}

            <button
              className={`msg-send-btn${!canSend ? ' disabled' : ''}`}
              onClick={handleSend}
              disabled={status === 'sending' || !canSend}
            >
              {status === 'sending' ? 'Sending...' : 'Send Message'}
            </button>
          </>
        )}

      </div>
    </div>
  )
}

