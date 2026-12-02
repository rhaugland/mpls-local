import { NextResponse } from 'next/server'
import { createClient } from '@supabase/supabase-js'

const SESSION_TOKEN = 'drg_dash_a7f3k9x2'

function isAuthed(request) {
  return request.cookies.get('ds')?.value === SESSION_TOKEN
}

function getClient() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
  return createClient(url, key)
}

// Bucket an array of ISO timestamp strings into day buckets for the last N days
function bucketByDay(timestamps, days) {
  const map = {}
  timestamps.forEach(ts => {
    const key = new Date(ts).toISOString().slice(0, 10)
    map[key] = (map[key] || 0) + 1
  })
  const result = []
  for (let i = days - 1; i >= 0; i--) {
    const d = new Date()
    d.setUTCHours(0, 0, 0, 0)
    d.setUTCDate(d.getUTCDate() - i)
    const key = d.toISOString().slice(0, 10)
    const label = new Date(key).toLocaleDateString('en-US', { month: 'short', day: 'numeric', timeZone: 'UTC' })
    result.push({ label, value: map[key] || 0 })
  }
  return result
}

// Bucket into 24 hour slots
function bucketByHour(timestamps) {
  const map = {}
  timestamps.forEach(ts => {
    const d = new Date(ts)
    d.setMinutes(0, 0, 0)
    const key = d.toISOString().slice(0, 13)
    map[key] = (map[key] || 0) + 1
  })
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
  if (!isAuthed(request)) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  const db = getClient()
  const now = new Date()
  const ago30 = new Date(now - 30 * 24 * 60 * 60 * 1000).toISOString()
  const ago24h = new Date(now - 24 * 60 * 60 * 1000).toISOString()

  try {
    const [viewsRes, totalViewsRes, signups7dRes, signups30dRes, totalSignupsRes] = await Promise.all([
      db.from('page_views').select('created_at').gte('created_at', ago30),
      db.from('page_views').select('*', { count: 'exact', head: true }),
      db.rpc('get_signup_stats', { days_back: 7 }),
      db.rpc('get_signup_stats', { days_back: 30 }),
      db.rpc('get_signup_total'),
    ])

    const viewTs     = (viewsRes.data || []).map(r => r.created_at)
    const views24hTs = viewTs.filter(ts => ts >= ago24h)

    // Convert RPC day-bucket rows into the same shape as bucketByDay
    function rpcToBuckets(rows, days) {
      const map = {}
      ;(rows || []).forEach(r => { map[r.day] = Number(r.count) })
      const result = []
      for (let i = days - 1; i >= 0; i--) {
        const d = new Date()
        d.setUTCHours(0, 0, 0, 0)
        d.setUTCDate(d.getUTCDate() - i)
        const key   = d.toISOString().slice(0, 10)
        const label = new Date(key).toLocaleDateString('en-US', { month: 'short', day: 'numeric', timeZone: 'UTC' })
        result.push({ label, value: map[key] || 0 })
      }
      return result
    }

    return NextResponse.json({
      views: {
        day:   bucketByHour(views24hTs),
        week:  bucketByDay(viewTs, 7),
        month: bucketByDay(viewTs, 30),
      },
      signups: {
        week:  rpcToBuckets(signups7dRes.data,  7),
        month: rpcToBuckets(signups30dRes.data, 30),
      },
      totals: {
        views:   totalViewsRes.count || 0,
        signups: totalSignupsRes.data || 0,
      },
    })
  } catch (err) {
    console.error('[dashboard/stats]', err)
    return NextResponse.json({ error: 'Failed to load stats' }, { status: 500 })
  }
}
