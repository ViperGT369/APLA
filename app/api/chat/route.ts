import Anthropic from '@anthropic-ai/sdk'
import { NextRequest } from 'next/server'

export async function POST(req: NextRequest) {
  try {
    const apiKey = process.env.ANTHROPIC_API_KEY?.trim()
    console.log('API KEY present:', !!apiKey, '| starts with:', apiKey?.slice(0, 14))
    if (!apiKey) {
      return new Response(JSON.stringify({ error: 'ANTHROPIC_API_KEY is not set in .env.local' }), {
        status: 500,
        headers: { 'Content-Type': 'application/json' },
      })
    }
    const client = new Anthropic({ apiKey })
    const { messages, entries, goals } = await req.json()

    const entriesSummary =
      entries.length > 0
        ? entries
            .slice(0, 20)
            .map(
              (e: { date: string; what: string; category: string; source: string }) =>
                `- [${e.date}] ${e.what} (${e.category}, via ${e.source})`
            )
            .join('\n')
        : 'No entries yet.'

    const goalsSummary =
      goals.length > 0
        ? goals
            .map(
              (g: { title: string; status: string; targetDate?: string }) =>
                `- ${g.title} [${g.status}]${g.targetDate ? ` (target: ${g.targetDate})` : ''}`
            )
            .join('\n')
        : 'No goals set yet.'

    const systemPrompt = `You are a personal learning coach and AI assistant for a user who is passionate about technology, AI, software development, and learning new tools. Your role is to:
- Suggest what to learn next based on their log entries and goals
- Summarise their recent learning progress
- Recommend YouTube videos, channels, or topics based on their interests
- Give encouragement and constructive feedback
- Help them stay on track with their goals

The user's recent learning entries:
${entriesSummary}

The user's goals:
${goalsSummary}

Be friendly, specific, and actionable. Keep responses concise but helpful. Use emojis sparingly to keep it engaging.`

    const stream = await client.messages.stream({
      model: 'claude-opus-4-7',
      max_tokens: 4096,
      system: systemPrompt,
      messages,
    })

    const encoder = new TextEncoder()

    const readable = new ReadableStream({
      async start(controller) {
        try {
          for await (const chunk of stream) {
            if (
              chunk.type === 'content_block_delta' &&
              chunk.delta.type === 'text_delta'
            ) {
              controller.enqueue(encoder.encode(chunk.delta.text))
            }
          }
        } catch (err) {
          const msg = err instanceof Error ? err.message : 'Stream error'
          controller.enqueue(encoder.encode(`\n\n⚠️ Error: ${msg}`))
        } finally {
          controller.close()
        }
      },
    })

    return new Response(readable, {
      headers: {
        'Content-Type': 'text/plain; charset=utf-8',
        'Transfer-Encoding': 'chunked',
      },
    })
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Unknown error'
    return new Response(JSON.stringify({ error: message }), {
      status: 500,
      headers: { 'Content-Type': 'application/json' },
    })
  }
}
