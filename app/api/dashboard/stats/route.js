import { NextResponse } from 'next/server'
import { createClient } from '@supabase/supabase-js'

const SESSION_TOKEN = 'drg_dash_a7f3k9x2'

function auth(request) {
  return request.cookies.get('ds')?.value === SESSION_TOKEN
}

// Use service role key if available, fall back to anon
function getClient() {
  const url  = process.env.NEXT_PUBLIC_SUPABASE_URL
  const key  = process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
  return createClient(url, key)
}

function fillDays(rows, days) {
  const map = {}
  rows.forEach(r => { map[r.day] = Number(r.count) })
  const result = []
  for (let i = days - 1; i >= 0; i--) {
    const d = new Date()
    d.setUTCHours(0, 0, 0, 0)
    d.setUTCDate(d.getUTCDate() - i)
    const key = d.toISOString().slice(0, 10)
    result.push({ label: key, value: map[key] || 0 })
  }
  return result
}

function fillHours(rows) {
  const map = {}
  rows.forEach(r => { map[r.hour] = Number(r.count) })
  const result = []
  for (let i = 23; i >= 0; i--) {
    const d = new Date()
    d.setMinutes(0, 0, 0)
    d.setHours(d.getHours() - i)
    const key = d.toISOString().slice(0, 13)
    const label = d.toLocaleTimeString('en-US', { hour: 'numeric', hour12: true })
    result.push({ label, value: map[key] || 0 })
  }
  return result
}

export async function GET(request) {
  if (!auth(request)) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  const db = getClient()

  // ── Page views: last 24h by hour ──────────────────────────────────
  const { data: views24h } = await db.rpc('page_views_by_hour', { hours_back: 24 })
    .catch(() => ({ data: null }))

  // ── Page views: last 7d by day ────────────────────────────────────
  const { data: views7d } = await db.rpc('page_views_by_day', { days_back: 7 })
    .catch(() => ({ data: null }))

  // ── Page views: last 30d by day ───────────────────────────────────
  const { data: views30d } = await db.rpc('page_views_by_day', { days_back: 30 })
    .catch(() => ({ data: null }))

  // ── Signups: last 7d by day ───────────────────────────────────────
  const { data: signups7d } = await db.rpc('signups_by_day', { days_back: 7 })
    .catch(() => ({ data: null }))

  // ── Signups: last 30d by day ──────────────────────────────────────
  const { data: signups30d } = await db.rpc('signups_by_day', { days_back: 30 })
    .catch(() => ({ data: null }))

  // ── Totals ────────────────────────────────────────────────────────
  const { count: totalViews }   = await db.from('page_views').select('*', { count: 'exact', head: true })
  const { count: totalSignups } = await db.from('profiles').select('*', { count: 'exact', head: true })

  return NextResponse.json({
    views: {
      day:   fillHours(views24h  || []),
      week:  fillDays(views7d    || [], 7),
      month: fillDays(views30d   || [], 30),
    },
    signups: {
      week:  fillDays(signups7d  || [], 7),
      month: fillDays(signups30d || [], 30),
    },
    totals: {
      views:   totalViews   || 0,
      signups: totalSignups || 0,
    },
  })
}
