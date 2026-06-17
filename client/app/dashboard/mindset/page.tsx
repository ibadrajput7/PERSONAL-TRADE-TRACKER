'use client'

import { useMemo, useState } from 'react'
import { Brain } from 'lucide-react'

const questions = [
  {
    id: 'q1',
    label: 'Am I trading to escape financial stress, or because my setup criteria are met?',
    options: [
      { value: 3, label: "My setup criteria are met — I'm following the plan" },
      { value: 1, label: 'Somewhere in between' },
      { value: 0, label: 'Honestly, I need the money right now' },
    ],
  },
  {
    id: 'q2',
    label: 'If I lose my next trade, how will I feel?',
    options: [
      { value: 3, label: "Fine — it's part of the process, I'll review and move on" },
      { value: 1, label: "A bit frustrated but I'll manage" },
      { value: 0, label: "Terrible — I can't afford another loss right now" },
    ],
  },
  {
    id: 'q3',
    label: 'Am I watching my P&L more than my charts right now?',
    options: [
      { value: 3, label: "No — I set my levels and I'm not staring at the screen" },
      { value: 1, label: 'Somewhat — I check occasionally' },
      { value: 0, label: "Yes — I've been watching every tick" },
    ],
  },
  {
    id: 'q4',
    label: 'Have I been patient and selective today, or have I been looking for trades?',
    options: [
      { value: 3, label: "Patient — I'm waiting for my exact criteria" },
      { value: 1, label: "Mostly patient but I've felt the pull" },
      { value: 0, label: "Looking for trades — I haven't been selective" },
    ],
  },
  {
    id: 'q5',
    label: 'Am I comfortable with uncertainty today?',
    options: [
      { value: 3, label: "Yes — I know I can't control outcomes, only my process" },
      { value: 1, label: "It's a bit uncomfortable" },
      { value: 0, label: 'No — I feel I need certainty and control' },
    ],
  },
]

const protocolCards = [
  { icon: '🌅', title: '30 minutes before session: Market context', body: 'Review higher timeframe bias on each watchlist pair. Check the economic calendar for the session. Write down your 3 key levels for each pair.' },
  { icon: '🧘', title: '10 minutes before: Mental preparation', body: 'Complete the pre-session emotional check-in. Read your commitment statement. Set your daily loss limit and accept it before opening the platform.' },
  { icon: '📋', title: 'In session: Process-focused execution', body: 'Your only job once in session is to wait for your criteria and execute when they appear. Set alerts, not alarm clocks.' },
  { icon: '📝', title: 'Post-session: Honest review', body: 'Complete your session review within 30 minutes of ending. One sentence of honest self-assessment per trade.' },
]

export default function MindsetPage() {
  const [answers, setAnswers] = useState<Record<string, number>>({
    q1: 1, q2: 1, q3: 1, q4: 1, q5: 1,
  })

  const { score, verdict, advice } = useMemo(() => {
    const total = Object.values(answers).reduce((a, b) => a + b, 0)
    const max = 15
    const pct = (total / max) * 100
    if (pct >= 80) {
      return {
        score: Math.round(pct),
        verdict: 'Strong mindset — trade your plan',
        advice: 'Your answers suggest process-focused thinking. Maintain this by sticking to A+ setups only.',
      }
    }
    if (pct >= 50) {
      return {
        score: Math.round(pct),
        verdict: 'Proceed with caution',
        advice: 'Some pressure or impatience is present. Reduce size or take a short break before the next trade.',
      }
    }
    return {
      score: Math.round(pct),
      verdict: 'Do not trade right now',
      advice: 'Financial pressure or poor emotional state detected. Step away until you can honestly answer in the green zone.',
    }
  }, [answers])

  return (
    <div className="min-h-screen bg-background text-foreground p-6">
      <div className="max-w-4xl mx-auto space-y-6">
        <div className="flex items-center gap-2 mb-2">
          <Brain className="w-8 h-8 text-primary" />
          <h1 className="text-2xl font-bold">Mindset score — today</h1>
        </div>
        <p className="text-sm text-muted-foreground mb-4">
          A quick 5-question assessment of your current trading mindset. Answer honestly — no one else sees this.
        </p>

        <div className="bg-card border border-border rounded-3xl p-6 space-y-4">
          {questions.map((q) => (
            <div key={q.id} className="rounded-2xl border border-border p-4">
              <p className="text-sm font-medium mb-2">{q.label}</p>
              <select
                value={answers[q.id]}
                onChange={(e) => setAnswers((prev) => ({ ...prev, [q.id]: parseInt(e.target.value, 10) }))}
                className="w-full bg-input border border-border rounded-xl px-3 py-2 text-sm"
              >
                {q.options.map((opt) => (
                  <option key={opt.value} value={opt.value}>{opt.label}</option>
                ))}
              </select>
            </div>
          ))}
          <div className="flex items-center gap-4 p-4 rounded-2xl bg-muted/20 border border-border">
            <div className="w-20 h-20 rounded-full border-2 border-primary flex items-center justify-center text-2xl font-bold text-primary">
              {score}
            </div>
            <div>
              <p className="font-semibold">{verdict}</p>
              <p className="text-sm text-muted-foreground mt-1">{advice}</p>
            </div>
          </div>
        </div>

        <div className="bg-card border border-border rounded-3xl p-6">
          <h2 className="text-sm font-bold uppercase tracking-wider text-muted-foreground mb-4">Peak performance protocol</h2>
          <div className="space-y-4">
            {protocolCards.map((card) => (
              <div key={card.title} className="rounded-2xl border border-border p-4">
                <p className="font-semibold">{card.icon} {card.title}</p>
                <p className="text-sm text-muted-foreground mt-2">{card.body}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}
