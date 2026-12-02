import { NextResponse } from 'next/server'
import Anthropic from '@anthropic-ai/sdk'

const client = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY })

export async function POST(request) {
  const { prompt, authorName } = await request.json()
  if (!prompt?.trim()) {
    return NextResponse.json({ error: 'Prompt is required' }, { status: 400 })
  }

  const message = await client.messages.create({
    model: 'claude-haiku-4-5-20251001',
    max_tokens: 600,
    messages: [
      {
        role: 'user',
        content: `You are a Minneapolis real estate expert writing for DRG, a boutique commercial real estate firm in downtown Minneapolis. Write a short article (under 280 words) for the DRG client-facing app.

Author: ${authorName || 'DRG Team'}
Topic requested: ${prompt.trim()}

Respond with ONLY this exact JSON — no markdown, no code fences, no explanation, nothing else before or after:
{"title":"...","body":"..."}

The body should be 2–3 short paragraphs separated by newlines. Keep it conversational, insightful, and specific to the Minneapolis market. No bullet points.`,
      },
    ],
  })

  try {
    let text = message.content[0].text.trim()
    // Strip markdown code fences if present
    text = text.replace(/^```json\s*/i, '').replace(/^```\s*/i, '').replace(/\s*```$/, '')
    const json = JSON.parse(text)
    if (!json.title || !json.body) throw new Error('Missing fields')
    return NextResponse.json({ title: json.title, body: json.body })
  } catch (e) {
    console.error('[generate-article] parse error:', e, message.content[0]?.text)
    return NextResponse.json({ error: 'Could not parse AI response' }, { status: 500 })
  }
}
