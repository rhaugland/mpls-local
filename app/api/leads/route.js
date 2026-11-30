import { NextResponse } from 'next/server'

export async function POST(request) {
  try {
    const { name, email } = await request.json()

    if (!name || !email) {
      return NextResponse.json({ error: 'Name and email required' }, { status: 400 })
    }

    // Log lead (visible in Vercel function logs)
    console.log(`[DRG LEAD] ${new Date().toISOString()} | ${name} | ${email}`)

    // TODO: wire up email delivery (Resend, SendGrid, or HubSpot)
    // await sendLeadEmail({ name, email })

    return NextResponse.json({ success: true })
  } catch (err) {
    return NextResponse.json({ error: err.message }, { status: 500 })
  }
}
