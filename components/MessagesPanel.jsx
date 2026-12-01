'use client'

import { useState, useEffect, useRef } from 'react'
import { useAuth } from '@/contexts/AuthContext'
import { supabase } from '@/lib/supabase'

function formatTime(ts) {
  const d = new Date(ts)
  const isToday = d.toDateString() === new Date().toDateString()
  if (isToday) return d.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' })
  return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit' })
}

export default function MessagesPanel({ onClose, onNewMessage }) {
  const { user, profile } = useAuth()
  const [messages, setMessages] = useState([])
  const [reply,    setReply]    = useState('')
  const [sending,  setSending]  = useState(false)
  const bottomRef = useRef(null)
  const inputRef  = useRef(null)

  useEffect(() => {
    if (!user) return

    supabase.from('messages').select('*').eq('user_id', user.id)
      .order('created_at', { ascending: true })
      .then(({ data }) => setMessages(data || []))

    const channel = supabase
      .channel(`messages:${user.id}`)
      .on('postgres_changes', {
        event: 'INSERT',
        schema: 'public',
        table: 'messages',
        filter: `user_id=eq.${user.id}`,
      }, payload => {
        setMessages(prev =>
          prev.find(m => m.id === payload.new.id) ? prev : [...prev, payload.new]
        )
      })
      .subscribe()

    return () => supabase.removeChannel(channel)
  }, [user])

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages])

  async function handleReply() {
    if (!reply.trim() || !user || sending) return
    setSending(true)
    const content = reply.trim()
    setReply('')

    const { data } = await supabase.from('messages').insert({
      user_id:   user.id,
      content,
      direction: 'outbound',
      agent:     messages[0]?.agent || 'team',
    }).select().single()

    if (data) {
      setMessages(prev => prev.find(m => m.id === data.id) ? prev : [...prev, data])
    }

    const name = [profile?.first_name, profile?.last_name].filter(Boolean).join(' ') || user.email
    fetch('/api/contact', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name, email: user.email, message: content, agent: messages[0]?.agent || 'team' }),
    }).catch(() => {})

    setSending(false)
    inputRef.current?.focus()
  }

  return (
    <div className="msg-overlay" onClick={e => { if (e.target === e.currentTarget) onClose() }}>
      <div className="msg-sheet chat-sheet">
        <div className="msg-handle" />

        <div className="chat-header">
          <div>
            <p className="msg-title">DRG Team</p>
            <p className="msg-subtitle">Downtown Resource Group</p>
          </div>
          <div className="chat-header-actions">
            <button className="chat-new-btn" onClick={onNewMessage} aria-label="New message">
              <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true">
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

        <div className="chat-messages">
          {messages.length === 0 && (
            <p className="chat-empty">No messages yet — tap + to start a new one.</p>
          )}
          {messages.map(m => (
            <div key={m.id} className={`chat-bubble-wrap ${m.direction === 'inbound' ? 'inbound' : 'outbound'}`}>
              {m.direction === 'inbound' && <span className="chat-from">DRG</span>}
              <div className="chat-bubble">{m.content}</div>
              <span className="chat-time">{formatTime(m.created_at)}</span>
            </div>
          ))}
          <div ref={bottomRef} />
        </div>

        <div className="chat-input-row">
          <input
            ref={inputRef}
            type="text"
            className="chat-input"
            placeholder="Reply..."
            value={reply}
            onChange={e => setReply(e.target.value)}
            onKeyDown={e => e.key === 'Enter' && handleReply()}
          />
          <button
            className="chat-send-btn"
            onClick={handleReply}
            disabled={!reply.trim() || sending}
            aria-label="Send"
          >
            <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true">
              <path d="M2 14L14 8L2 2L4.5 8L2 14Z" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round"/>
              <path d="M4.5 8H14" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round"/>
            </svg>
          </button>
        </div>
      </div>
    </div>
  )
}
