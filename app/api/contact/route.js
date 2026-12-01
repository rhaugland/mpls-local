export async function POST(request) {
  try {
    const { name, email, message, agent } = await request.json()

    if (!name || !message) {
      return Response.json({ error: 'Name and message are required' }, { status: 400 })
    }

    // ── Send email ──────────────────────────────────────────────────
    // Plug in your email provider here. Example with Resend:
    //
    // import { Resend } from 'resend'
    // const resend = new Resend(process.env.RESEND_API_KEY)
    // await resend.emails.send({
    //   from: 'DRG Directory <noreply@drgmpls.com>',
    //   to: 'team@drgmpls.com',
    //   subject: `New message from ${name}`,
    //   text: [
    //     `From: ${name}`,
    //     email ? `Email: ${email}` : '',
    //     `Directed to: ${agent}`,
    //     '',
    //     message,
    //   ].filter(Boolean).join('\n'),
    // })

    console.log('[Contact]', { name, email, agent, message })

    return Response.json({ success: true })
  } catch (err) {
    console.error('[Contact] error:', err)
    return Response.json({ error: 'Internal error' }, { status: 500 })
  }
}
