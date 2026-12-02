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

Respond with ONLY valid JSON in this exact format, no markdown, no code fences:
{"title":"...","body":"..."}

The body should be 2–3 short paragraphs separated by newlines. Keep it conversational, insightful, and specific to the Minneapolis market. No bullet points.`,
      },
    ],
  })

  try {
    const text = message.content[0].text.trim()
    const json = JSON.parse(text)
    return NextResponse.json({ title: json.title, body: json.body })
  } catch {
    return NextResponse.json({ error: 'Could not parse AI response' }, { status: 500 })
  }
}
