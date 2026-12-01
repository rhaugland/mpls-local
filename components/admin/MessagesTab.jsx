'use client'

import { useState, useEffect, useRef } from 'react'
import { supabase } from '@/lib/supabase'

function formatTime(ts) {
  const d = new Date(ts)
  const isToday = d.toDateString() === new Date().toDateString()
  if (isToday) return d.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' })
  return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit' })
}

// ── Thread ─────────────────────────────────────────────────────────

function Thread({ agentKey, userId, userName, messages, onBack }) {
  const [reply,   setReply]   = useState('')
  const [sending, setSending] = useState(false)
  const bottomRef = useRef(null)

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages.length])

  async function handleSend() {
    if (!reply.trim() || sending) return
    setSending(true)
    const content = reply.trim()
    setReply('')
    await supabase.from('messages').insert({
      user_id:   userId,
      content,
      direction: 'inbound',
      agent:     agentKey,
    })
    setSending(false)
  }

  const thread = messages.filter(m => m.user_id === userId)

  return (
    <div className="admin-thread-wrap">
      <div className="admin-thread-header">
        <button className="admin-back-btn" onClick={onBack}>
          <svg width="9" height="15" viewBox="0 0 9 15" fill="none">
            <path d="M7.5 1.5L1.5 7.5L7.5 13.5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
          </svg>
          Inbox
        </button>
        <span className="admin-thread-label">{userName || 'Conversation'}</span>
      </div>

      <div className="admin-thread-messages">
        {thread.map(m => (
          <div key={m.id} className={`admin-bubble-wrap ${m.direction === 'inbound' ? 'inbound' : 'outbound'}`}>
            <div className="admin-bubble">{m.content}</div>
            <span className="admin-bubble-time">{formatTime(m.created_at)}</span>
          </div>
        ))}
        <div ref={bottomRef} />
      </div>

      <div className="admin-reply-row">
        <input
          type="text"
          className="admin-reply-input"
          placeholder="Reply…"
          value={reply}
          onChange={e => setReply(e.target.value)}
          onKeyDown={e => e.key === 'Enter' && handleSend()}
        />
        <button className="admin-reply-btn" onClick={handleSend} disabled={!reply.trim() || sending}>
          <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
            <path d="M2 14L14 8L2 2L4.5 8L2 14Z" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round"/>
            <path d="M4.5 8H14" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round"/>
          </svg>
        </button>
      </div>
    </div>
  )
}

// ── Inbox ──────────────────────────────────────────────────────────

export default function MessagesTab({ teamMember }) {
  const [messages,   setMessages]   = useState([])
  const [userNames,  setUserNames]  = useState({})
  const [selectedId, setSelectedId] = useState(null)
  const [loading,    setLoading]    = useState(true)

  useEffect(() => {
    load()

    const channel = supabase.channel(`admin-messages:${teamMember.agent_key}`)
      .on('postgres_changes', {
        event: 'INSERT', schema: 'public', table: 'messages',
        filter: `agent=eq.${teamMember.agent_key}`,
      }, payload => {
        setMessages(prev =>
          prev.find(m => m.id === payload.new.id) ? prev : [...prev, payload.new]
        )
      })
      .subscribe()

    return () => supabase.removeChannel(channel)
  }, [teamMember.agent_key])

  async function load() {
    setLoading(true)
    const { data } = await supabase.from('messages')
      .select('*')
      .eq('agent', teamMember.agent_key)
      .order('created_at', { ascending: true })
    const msgs = data || []
    setMessages(msgs)

    // Fetch names for unique user_ids
    const ids = [...new Set(msgs.map(m => m.user_id).filter(Boolean))]
    if (ids.length) {
      const { data: profiles } = await supabase.from('profiles')
        .select('id, first_name, last_name, email')
        .in('id', ids)
      if (profiles) {
        const map = {}
        profiles.forEach(p => {
          const name = [p.first_name, p.last_name].filter(Boolean).join(' ')
          map[p.id] = name || p.email || 'Unknown'
        })
        setUserNames(map)
      }
    }
    setLoading(false)
  }

  // Group by user_id — latest message per user
  const conversations = Object.values(
    messages.reduce((acc, m) => {
      if (!acc[m.user_id] || new Date(m.created_at) > new Date(acc[m.user_id].latest.created_at)) {
        acc[m.user_id] = { userId: m.user_id, latest: m }
      }
      return acc
    }, {})
  ).sort((a, b) => new Date(b.latest.created_at) - new Date(a.latest.created_at))

  if (selectedId) {
    return (
      <Thread
        agentKey={teamMember.agent_key}
        userId={selectedId}
        userName={userNames[selectedId]}
        messages={messages}
        onBack={() => setSelectedId(null)}
      />
    )
  }

  return (
    <div className="admin-panel">
      <p className="admin-panel-title">Message Inbox</p>
      <p className="admin-panel-sub">Messages sent to {teamMember.name} — tap to reply.</p>

      {loading && <p className="admin-empty">Loading…</p>}
      {!loading && conversations.length === 0 && (
        <p className="admin-empty">No messages yet.</p>
      )}

      <div className="admin-inbox-list">
        {conversations.map(({ userId, latest }) => {
          const name = userNames[userId] || 'Unknown'
          const initial = name[0].toUpperCase()
          return (
          <button key={userId} className="admin-convo-row" onClick={() => setSelectedId(userId)}>
            <div className="admin-convo-avatar">{initial}</div>
            <div className="admin-convo-body">
              <div className="admin-convo-top">
                <span className="admin-convo-label">{name}</span>
                <span className="admin-convo-time">
                  {new Date(latest.created_at).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
                </span>
              </div>
              <p className="admin-convo-preview">
                {latest.direction !== 'inbound' ? '' : 'You: '}
                {latest.content.length > 55 ? latest.content.slice(0, 55) + '…' : latest.content}
              </p>
            </div>
            <svg width="8" height="13" viewBox="0 0 8 13" fill="none">
              <path d="M1.5 1.5L6.5 6.5L1.5 11.5" stroke="#aaa" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"/>
            </svg>
          </button>
        )})}
      </div>
    </div>
  )
}
