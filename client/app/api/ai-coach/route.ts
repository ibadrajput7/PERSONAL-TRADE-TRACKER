import { NextResponse } from 'next/server'
import { answerFromJournal, buildJournalSummary } from '@/lib/ai-coach'
import type { Trade } from '@/lib/types'

export async function POST(request: Request) {
  try {
    const body = await request.json()
    const question = String(body.question || '')
    const trades = (body.trades || []) as Trade[]
    const apiKey = process.env.ANTHROPIC_API_KEY

    if (!apiKey) {
      return NextResponse.json({ text: answerFromJournal(question, trades) })
    }

    const summary = buildJournalSummary(trades)
    const resp = await fetch('https://api.anthropic.com/v1/messages', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-api-key': apiKey,
        'anthropic-version': '2023-06-01',
      },
      body: JSON.stringify({
        model: 'claude-sonnet-4-20250514',
        max_tokens: 1000,
        messages: [
          {
            role: 'user',
            content: `You are an expert trading coach. The trader asked: "${question}"\n\nJournal summary:\n${JSON.stringify(summary, null, 2)}\n\nGive a specific, actionable response in 3-4 sentences. Be direct and data-driven.`,
          },
        ],
      }),
    })

    if (!resp.ok) {
      return NextResponse.json({ text: answerFromJournal(question, trades) })
    }

    const data = await resp.json()
    const text = data.content?.map((c: { text?: string }) => c.text || '').join('') || answerFromJournal(question, trades)
    return NextResponse.json({ text })
  } catch {
    return NextResponse.json({ text: 'Could not analyze right now. Please try again.' }, { status: 500 })
  }
}
