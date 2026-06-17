'use client'

import { useMemo, useState } from 'react'
import { useTrades } from '@/hooks/use-trades'
import type { MonthlyReviewReflection } from '@/lib/types'
import { fxStats, monthKey, pct1, rTxt } from '@/lib/trade-math'

export default function ReviewPage() {
  const { trades } = useTrades()
  const [reviews, setReviews] = useState<Record<string, MonthlyReviewReflection>>({})

  const months = useMemo(() => {
    const keys = new Set(trades.map((t) => t.date.slice(0, 7)))
    keys.add(monthKey())
    return [...keys].sort().reverse()
  }, [trades])

  const [selectedMonth, setSelectedMonth] = useState(months[0] || monthKey())
  const [saved, setSaved] = useState(false)

  const reflection = reviews[selectedMonth] || {
    worked: '',
    failed: '',
    mistake: '',
    lesson: '',
    improve: '',
    stop: '',
  }

  const monthTrades = trades.filter((t) => t.date.startsWith(selectedMonth))
  const stats = useMemo(() => fxStats(monthTrades), [monthTrades])

  function updateField(field: keyof MonthlyReviewReflection, value: string) {
    setReviews((prev) => ({
      ...prev,
      [selectedMonth]: { ...reflection, [field]: value },
    }))
  }

  function saveReview() {
    setReviews((prev) => ({ ...prev, [selectedMonth]: reflection }))
    setSaved(true)
    window.setTimeout(() => setSaved(false), 2000)
  }

  return (
    <div className="min-h-screen bg-background text-foreground p-6">
      <div className="max-w-4xl mx-auto space-y-6">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-3">
          <div>
            <h1 className="text-2xl font-bold">Monthly review</h1>
            <p className="text-sm text-muted-foreground mt-1">Data-driven summary plus your reflection.</p>
          </div>
          <select
            value={selectedMonth}
            onChange={(e) => setSelectedMonth(e.target.value)}
            className="bg-input border border-border rounded-xl px-3 py-2 text-sm max-w-[200px]"
          >
            {months.map((m) => (
              <option key={m} value={m}>{m}</option>
            ))}
          </select>
        </div>

        <div className="bg-card border border-border rounded-3xl p-6">
          <h2 className="text-sm font-bold uppercase text-muted-foreground mb-3">Automatic summary — {selectedMonth}</h2>
          {monthTrades.length === 0 ? (
            <p className="text-sm text-muted-foreground">No trades in this month.</p>
          ) : (
            <div className="grid grid-cols-2 md:grid-cols-4 gap-3 text-sm">
              <div><span className="text-muted-foreground">Trades</span><p className="font-semibold">{stats.n}</p></div>
              <div><span className="text-muted-foreground">Net P&L</span><p className="font-semibold">${stats.netPnl.toFixed(0)}</p></div>
              <div><span className="text-muted-foreground">Win rate</span><p className="font-semibold">{stats.decided ? pct1(stats.winRate) : '—'}</p></div>
              <div><span className="text-muted-foreground">Expectancy</span><p className="font-semibold">{stats.rCount ? rTxt(stats.expectancyR) : '—'}</p></div>
            </div>
          )}
        </div>

        <div className="bg-card border border-border rounded-3xl p-6 space-y-4">
          <h2 className="text-sm font-bold uppercase text-muted-foreground">Your reflection</h2>
          {(
            [
              ['worked', 'What worked?'],
              ['failed', "What didn't work?"],
              ['mistake', 'Most costly mistake?'],
              ['lesson', 'Biggest lesson?'],
              ['improve', 'One thing to improve next month?'],
              ['stop', 'One thing to stop doing immediately?'],
            ] as const
          ).map(([key, label]) => (
            <div key={key}>
              <label className="text-sm font-medium">{label}</label>
              <textarea
                className="w-full mt-1 bg-input border border-border rounded-xl p-3 text-sm"
                rows={2}
                value={reflection[key]}
                onChange={(e) => updateField(key, e.target.value)}
              />
            </div>
          ))}
          <div className="flex items-center gap-3">
            <button type="button" onClick={saveReview} className="rounded-2xl bg-primary px-4 py-2 text-sm font-semibold text-background">
              Save review
            </button>
            {saved && <span className="text-xs text-[var(--profit)]">Saved</span>}
          </div>
        </div>

        <div className="bg-card border border-border rounded-3xl p-6">
          <h2 className="text-sm font-bold uppercase text-muted-foreground mb-3">Saved reviews</h2>
          {Object.keys(reviews).length === 0 ? (
            <p className="text-sm text-muted-foreground">No saved reviews yet.</p>
          ) : (
            Object.keys(reviews).sort().reverse().map((m) => (
              <p key={m} className="text-sm border-b border-border py-2">{m} — {reviews[m].lesson || 'No lesson written'}</p>
            ))
          )}
        </div>
      </div>
    </div>
  )
}
