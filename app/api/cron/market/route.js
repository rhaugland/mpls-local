import { revalidateTag } from 'next/cache'
import { NextResponse } from 'next/server'

export const dynamic = 'force-dynamic'

export async function GET(request) {
  // Vercel Cron sends Authorization: Bearer {CRON_SECRET} automatically
  const auth = request.headers.get('authorization')
  const secret = process.env.CRON_SECRET
  if (secret && auth !== `Bearer ${secret}`) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  revalidateTag('market')

  console.log(`[DRG MARKET CRON] Revalidated at ${new Date().toISOString()}`)

  return NextResponse.json({ ok: true, revalidated: new Date().toISOString() })
}
