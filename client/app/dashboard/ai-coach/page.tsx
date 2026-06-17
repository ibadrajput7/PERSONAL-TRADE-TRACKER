'use client'

import { useState } from 'react'
import { useTrades } from '@/hooks/use-trades'
import { answerFromJournal } from '@/lib/ai-coach'

type ChatMessage = { role: 'user' | 'coach'; text: string }

const quickPrompts = [
  'What is my best performing setup?',
  'Which session should I avoid?',
  'What mistakes am I repeating?',
  'How can I improve my win rate?',
  'Analyze my psychology patterns',
]

export default function AICoachPage() {
  const { trades } = useTrades()
  const [messages, setMessages] = useState<ChatMessage[]>([])
  const [input, setInput] = useState('')
  const [loading, setLoading] = useState(false)

  async function askAI(question?: string) {
    const q = (question ?? input).trim()
    if (!q) return
    setInput('')
    setMessages((prev) => [...prev, { role: 'user', text: q }])
    setLoading(true)

    try {
      const resp = await fetch('/api/ai-coach', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ question: q, trades }),
      })
      if (resp.ok) {
        const data = await resp.json()
        setMessages((prev) => [...prev, { role: 'coach', text: data.text }])
      } else {
        throw new Error('API unavailable')
      }
    } catch {
      setMessages((prev) => [...prev, { role: 'coach', text: answerFromJournal(q, trades) }])
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-background text-foreground p-6">
      <div className="max-w-3xl mx-auto space-y-6">
        <div>
          <h1 className="text-2xl font-bold">AI trade coach</h1>
          <p className="text-sm text-muted-foreground mt-1">Ask about your journal. Uses your saved trades for context.</p>
        </div>

        <div className="bg-card border border-border rounded-3xl p-4 min-h-[320px] max-h-[480px] overflow-y-auto space-y-3">
          {messages.length === 0 && (
            <p className="text-sm text-muted-foreground text-center py-12">Ask a question to start.</p>
          )}
          {messages.map((m, i) => (
            <div
              key={i}
              className={`rounded-2xl p-3 text-sm ${m.role === 'user' ? 'bg-muted/30 ml-8' : 'bg-primary/10 mr-8 border border-primary/20'}`}
            >
              <p className="text-xs font-bold uppercase mb-1 text-muted-foreground">{m.role === 'user' ? 'You' : 'AI coach'}</p>
              <p>{m.text}</p>
            </div>
          ))}
          {loading && (
            <p className="text-sm text-muted-foreground">Analyzing your journal data...</p>
          )}
        </div>

        <div className="flex gap-2">
          <input
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && askAI()}
            placeholder="e.g. Why do I keep losing on Fridays?"
            className="flex-1 bg-input border border-border rounded-xl px-4 py-3 text-sm"
          />
          <button type="button" onClick={() => askAI()} className="rounded-xl bg-primary px-4 py-3 text-sm font-semibold text-background">
            Ask
          </button>
        </div>

        <div className="flex flex-wrap gap-2">
          {quickPrompts.map((p) => (
            <button
              key={p}
              type="button"
              onClick={() => askAI(p)}
              className="rounded-full border border-border px-3 py-1.5 text-xs hover:bg-muted/30"
            >
              {p}
            </button>
          ))}
        </div>
      </div>
    </div>
  )
}
