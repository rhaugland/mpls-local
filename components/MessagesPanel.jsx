'use client'

import { useState, useEffect, useRef } from 'react'
import { useAuth } from '@/contexts/AuthContext'
import { supabase } from '@/lib/supabase'

function agentInitial(name) {
  return (name || 'D')[0].toUpperCase()
}

function formatTime(ts) {
  const d = new Date(ts)
  const isToday = d.toDateString() === new Date().toDateString()
  if (isToday) return d.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' })
  return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })
}

function formatFullTime(ts) {
  const d = new Date(ts)
  const isToday = d.toDateString() === new Date().toDateString()
  if (isToday) return d.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' })
  return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit' })
}

// ── Thread View ────────────────────────────────────────────────────

function ThreadView({ agent, messages, onBack, onNewMessage, agentNames }) {
  const { user, profile } = useAuth()
  const [reply,   setReply]   = useState('')
  const [sending, setSending] = useState(false)
  const bottomRef = useRef(null)
  const inputRef  = useRef(null)

  const thread = messages.filter(m => m.agent === agent)

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [thread.length])

  async function handleSend() {
    if (!reply.trim() || !user || sending) return
    setSending(true)
    const content = reply.trim()
    setReply('')

    const { error: insertErr } = await supabase.from('messages').insert({
      user_id: user.id, content, direction: 'outbound', agent,
    })
    if (insertErr) {
      await supabase.from('messages').insert({ user_id: user.id, content, agent })
    }

    const name = [profile?.first_name, profile?.last_name].filter(Boolean).join(' ') || user.email
    fetch('/api/contact', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name, email: user.email, message: content, agent }),
    }).catch(() => {})

    setSending(false)
    inputRef.current?.focus()
  }

  return (
    <>
      <div className="chat-thread-header">
        <button className="chat-back-btn" onClick={onBack}>
          <svg width="9" height="15" viewBox="0 0 9 15" fill="none">
            <path d="M7.5 1.5L1.5 7.5L7.5 13.5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
          </svg>
          <span>Back</span>
        </button>
        <div className="chat-thread-contact">
          <div className="chat-contact-avatar">{agentInitial(agentNames[agent] || 'DRG')}</div>
          <span className="chat-contact-name">{agentNames[agent] || 'DRG'}</span>
        </div>
        <button className="chat-new-btn" onClick={onNewMessage} aria-label="New message">
          <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
            <path d="M8 3V13M3 8H13" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round"/>
          </svg>
        </button>
      </div>

      <div className="chat-messages">
        {thread.map(m => (
          <div key={m.id} className={`chat-bubble-wrap ${m.direction === 'inbound' ? 'inbound' : 'outbound'}`}>
            {m.direction === 'inbound' && <span className="chat-from">{agentNames[m.agent] || 'DRG'}</span>}
            <div className="chat-bubble">{m.content}</div>
            <span className="chat-time">{formatFullTime(m.created_at)}</span>
          </div>
        ))}
        <div ref={bottomRef} />
      </div>

      <div className="chat-input-row">
        <input
          ref={inputRef}
          type="text"
          className="chat-input"
          placeholder="Message..."
          value={reply}
          onChange={e => setReply(e.target.value)}
          onKeyDown={e => e.key === 'Enter' && handleSend()}
        />
        <button className="chat-send-btn" onClick={handleSend} disabled={!reply.trim() || sending} aria-label="Send">
          <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
            <path d="M2 14L14 8L2 2L4.5 8L2 14Z" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round"/>
            <path d="M4.5 8H14" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round"/>
          </svg>
        </button>
      </div>
    </>
  )
}

// ── Inbox View ─────────────────────────────────────────────────────

function InboxView({ messages, onSelectAgent, onNewMessage, onClose, agentNames }) {
  const conversations = Object.entries(
    messages.reduce((acc, m) => {
      if (!acc[m.agent]) acc[m.agent] = []
      acc[m.agent].push(m)
      return acc
    }, {})
  )
    .map(([agent, msgs]) => ({ agent, latest: msgs[msgs.length - 1] }))
    .sort((a, b) => new Date(b.latest.created_at) - new Date(a.latest.created_at))

  return (
    <>
      <div className="chat-inbox-header">
        <p className="chat-inbox-title">Messages</p>
        <div className="chat-header-actions">
          <button className="chat-new-btn" onClick={onNewMessage} aria-label="New message">
            <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
              <path d="M8 3V13M3 8H13" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round"/>
            </svg>
          </button>
          <button className="msg-close-btn" onClick={onClose}>
            <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
              <path d="M2 2L12 12M12 2L2 12" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round"/>
            </svg>
          </button>
        </div>
      </div>

      <div className="chat-inbox-list">
        {conversations.length === 0 && (
          <p className="chat-empty">No messages yet — tap + to start one.</p>
        )}
        {conversations.map(({ agent, latest }) => (
          <button key={agent} className="chat-convo-row" onClick={() => onSelectAgent(agent)}>
            <div className="chat-convo-avatar">{agentInitial(agentNames[agent] || 'DRG')}</div>
            <div className="chat-convo-body">
              <div className="chat-convo-top">
                <span className="chat-convo-name">{agentNames[agent] || 'DRG'}</span>
                <span className="chat-convo-time">{formatTime(latest.created_at)}</span>
              </div>
              <p className="chat-convo-preview">
                {latest.direction !== 'inbound' ? 'You: ' : ''}
                {latest.content.length > 48 ? latest.content.slice(0, 48) + '…' : latest.content}
              </p>
            </div>
            <svg width="8" height="13" viewBox="0 0 8 13" fill="none" className="chat-convo-chevron">
              <path d="M1.5 1.5L6.5 6.5L1.5 11.5" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"/>
            </svg>
          </button>
        ))}
      </div>
    </>
  )
}

// ── MessagesPanel ──────────────────────────────────────────────────

export default function MessagesPanel({ onClose, onNewMessage, initialAgent }) {
  const { user } = useAuth()
  const [messages,      setMessages]      = useState([])
  const [selectedAgent, setSelectedAgent] = useState(initialAgent || null)
  const [agentNames,    setAgentNames]    = useState({ team: 'DRG Team' })

  useEffect(() => {
    supabase.from('team_members').select('agent_key, name').then(({ data }) => {
      if (!data) return
      const map = { team: 'DRG Team' }
      data.forEach(m => {
        const parts = m.name.trim().split(' ')
        map[m.agent_key] = parts.length >= 2
          ? `${parts[0]} ${parts[parts.length - 1][0]}.`
          : parts[0]
      })
      setAgentNames(map)
    })
  }, [])

  useEffect(() => {
    if (!user) return

    supabase.from('messages').select('*').eq('user_id', user.id)
      .order('created_at', { ascending: true })
      .then(({ data }) => setMessages(data || []))

    const channel = supabase
      .channel(`messages:${user.id}`)
      .on('postgres_changes', {
        event: 'INSERT', schema: 'public', table: 'messages',
        filter: `user_id=eq.${user.id}`,
      }, payload => {
        setMessages(prev =>
          prev.find(m => m.id === payload.new.id) ? prev : [...prev, payload.new]
        )
      })
      .subscribe()

    return () => supabase.removeChannel(channel)
  }, [user])

  return (
    <div className="msg-overlay" onClick={e => { if (e.target === e.currentTarget) onClose() }}>
      <div className="msg-sheet chat-sheet">
        <div className="msg-handle" />

        {selectedAgent ? (
          <ThreadView
            agent={selectedAgent}
            messages={messages}
            onBack={() => setSelectedAgent(null)}
            onNewMessage={onNewMessage}
            agentNames={agentNames}
          />
        ) : (
          <InboxView
            messages={messages}
            onSelectAgent={setSelectedAgent}
            onNewMessage={onNewMessage}
            onClose={onClose}
            agentNames={agentNames}
          />
        )}
      </div>
    </div>
  )
}
