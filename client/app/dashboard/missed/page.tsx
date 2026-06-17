'use client'

import { useMemo, useState, useEffect } from 'react'
import { useSearchParams } from 'next/navigation'
import type { MissedTrade } from '@/lib/types'
import { ChevronDown, X } from 'lucide-react'
import { missedTradesApi } from '@/lib/api-client'

const pairs = ['EUR/USD', 'GBP/USD', 'USD/JPY', 'AUD/USD', 'XAU/USD', 'Other']
const reasons = [
  'Hesitation / fear',
  'Not at screen',
  'Doubted my analysis',
  'Missed the alert',
  'Over-filtered',
  'Other',
]
const sessions = ['Asian', 'London', 'New York', 'London/NY Overlap']
const emotionalStates = ['Calm', 'Anxious', 'Frustrated', 'Distracted', 'Fatigued', 'FOMO']

export default function MissedPage() {
  const searchParams = useSearchParams()
  const sessionId = searchParams.get('account_id')

  const [missed, setMissed] = useState<MissedTrade[]>([])
  const [pair, setPair] = useState('EUR/USD')
  const [date, setDate] = useState(new Date().toISOString().slice(0, 10))
  const [direction, setDirection] = useState('Long')
  const [strat, setStrat] = useState('Breakout')
  const [entry, setEntry] = useState('')
  const [tp, setTp] = useState('')
  const [sl, setSl] = useState('')
  const [session, setSession] = useState('London')
  const [emotionalState, setEmotionalState] = useState('Calm')
  const [reason, setReason] = useState(reasons[0])
  const [notes, setNotes] = useState('')
  const [screenshot, setScreenshot] = useState<string>('')
  const [saved, setSaved] = useState(false)
  const [confirmingId, setConfirmingId] = useState<number | null>(null)
  const [confirmOutcome, setConfirmOutcome] = useState('')
  const [confirmActualR, setConfirmActualR] = useState('')
  const [expandedId, setExpandedId] = useState<number | null>(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [lightboxSrc, setLightboxSrc] = useState<string | null>(null)

  useEffect(() => {
    if (sessionId) {
      loadMissedTrades()
    }
  }, [sessionId])

  const loadMissedTrades = async () => {
    if (!sessionId) return
    try {
      setLoading(true)
      setError(null)
      const response = await missedTradesApi.list(parseInt(sessionId))
      if (response.data) {
        setMissed(response.data)
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load missed trades')
      console.error('Error loading missed trades:', err)
    } finally {
      setLoading(false)
    }
  }

  const reasonCounts = useMemo(() => {
    const counts: Record<string, number> = {}
    missed.forEach((m) => {
      counts[m.reason] = (counts[m.reason] || 0) + 1
    })
    return Object.entries(counts).sort((a, b) => b[1] - a[1])
  }, [missed])

  const calculateRR = () => {
    const e = parseFloat(entry)
    const s = parseFloat(sl)
    const t = parseFloat(tp)
    if (!e || !s || !t) return null
    const risk = Math.abs(e - s)
    const reward = Math.abs(t - e)
    if (risk === 0) return null
    return (reward / risk).toFixed(2)
  }

  const handleScreenshotChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (file) {
      const reader = new FileReader()
      reader.onloadend = () => {
        setScreenshot(reader.result as string)
      }
      reader.readAsDataURL(file)
    }
  }

  const saveMissed = async () => {
    if (!sessionId) {
      setError('No trading account selected')
      return
    }
    try {
      setError(null)
      const response = await missedTradesApi.create(parseInt(sessionId), {
        pair,
        date,
        direction: direction as 'Long' | 'Short',
        strategy: strat,
        session,
        entry: entry ? parseFloat(entry) : undefined,
        tp: tp ? parseFloat(tp) : undefined,
        sl: sl ? parseFloat(sl) : undefined,
        emotional_state: emotionalState,
        reason,
        notes: notes.trim(),
        screenshot: screenshot || undefined,
      })
      if (response.data) {
        setMissed((prev) => [response.data, ...prev])
      }
      setNotes('')
      setEntry('')
      setTp('')
      setSl('')
      setScreenshot('')
      setSaved(true)
      window.setTimeout(() => setSaved(false), 2000)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to save missed trade')
      console.error('Error saving missed trade:', err)
    }
  }

  const handleConfirmOutcome = async (id: number) => {
    try {
      setError(null)
      const response = await missedTradesApi.confirmOutcome(id, {
        outcome: confirmOutcome as 'Hit TP' | 'Hit SL' | "Didn't trigger" | 'Still pending',
        actual_r: confirmActualR ? parseFloat(confirmActualR) : undefined,
      })
      if (response.data) {
        setMissed((prev) =>
          prev.map((m) => (m.id === id ? response.data : m))
        )
      }
      setConfirmingId(null)
      setConfirmOutcome('')
      setConfirmActualR('')
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to confirm outcome')
    }
  }

  const handleDeleteTrade = async (id: number) => {
    try {
      setError(null)
      await missedTradesApi.delete(id)
      setMissed((prev) => prev.filter((m) => m.id !== id))
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to delete missed trade')
    }
  }

  if (!sessionId) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="bg-card border border-border rounded-3xl p-8 text-center max-w-sm">
          <p className="font-semibold mb-2">No trading account selected</p>
          <p className="text-sm text-muted-foreground mb-4">
            Please select a trading account first.
          </p>
          <a href="/sessions" className="text-sm text-primary underline">
            Go to accounts
          </a>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-background text-foreground p-6">
      <div className="max-w-4xl mx-auto space-y-6">

        {error && (
          <div className="bg-red-900/20 border border-red-900/40 rounded-3xl p-4">
            <p className="text-sm text-red-400">{error}</p>
          </div>
        )}

        {/* Log form */}
        <div className="bg-card border border-border rounded-3xl p-6">
          <h1 className="text-2xl font-bold">Log a missed trade</h1>
          <p className="text-sm text-muted-foreground mt-2">
            Record trades you saw but did not take. Identifies patterns in hesitation and missed opportunities.
          </p>
          <div className="grid gap-4 md:grid-cols-2 mt-6">
            <Field label="Pair">
              <select value={pair} onChange={(e) => setPair(e.target.value)} className="w-full bg-input border border-border rounded-xl px-4 py-3 text-sm focus:border-primary focus:outline-none">
                {pairs.map((p) => <option key={p}>{p}</option>)}
              </select>
            </Field>

            <Field label="Date">
              <input type="date" value={date} onChange={(e) => setDate(e.target.value)} className="w-full bg-input border border-border rounded-xl px-4 py-3 text-sm focus:border-primary focus:outline-none" />
            </Field>

            <Field label="Session">
              <select value={session} onChange={(e) => setSession(e.target.value)} className="w-full bg-input border border-border rounded-xl px-4 py-3 text-sm focus:border-primary focus:outline-none">
                {sessions.map((s) => <option key={s}>{s}</option>)}
              </select>
            </Field>

            <Field label="Direction">
              <select value={direction} onChange={(e) => setDirection(e.target.value)} className="w-full bg-input border border-border rounded-xl px-4 py-3 text-sm focus:border-primary focus:outline-none">
                <option>Long</option>
                <option>Short</option>
              </select>
            </Field>

            <Field label="Setup">
              <select value={strat} onChange={(e) => setStrat(e.target.value)} className="w-full bg-input border border-border rounded-xl px-4 py-3 text-sm focus:border-primary focus:outline-none">
                <option>Breakout</option>
                <option>Trend following</option>
                <option>Mean reversion</option>
                <option>Support/Resistance</option>
                <option>ICT / Smart money</option>
                <option>Other</option>
              </select>
            </Field>

            <Field label="Emotional State">
              <select value={emotionalState} onChange={(e) => setEmotionalState(e.target.value)} className="w-full bg-input border border-border rounded-xl px-4 py-3 text-sm focus:border-primary focus:outline-none">
                {emotionalStates.map((es) => <option key={es}>{es}</option>)}
              </select>
            </Field>

            <Field label="Entry">
              <input type="number" step="0.00001" value={entry} onChange={(e) => setEntry(e.target.value)} className="w-full bg-input border border-border rounded-xl px-4 py-3 text-sm focus:border-primary focus:outline-none" />
            </Field>

            <Field label="Stop Loss">
              <input type="number" step="0.00001" value={sl} onChange={(e) => setSl(e.target.value)} className="w-full bg-input border border-border rounded-xl px-4 py-3 text-sm focus:border-primary focus:outline-none" />
            </Field>

            <Field label="Take Profit">
              <input type="number" step="0.00001" value={tp} onChange={(e) => setTp(e.target.value)} className="w-full bg-input border border-border rounded-xl px-4 py-3 text-sm focus:border-primary focus:outline-none" />
            </Field>

            {calculateRR() && (
              <div className="rounded-xl bg-input border border-border px-4 py-3 flex items-center">
                <div>
                  <p className="text-xs uppercase tracking-wide text-muted-foreground mb-1">Live R:R</p>
                  <p className="text-lg font-semibold">{calculateRR()}:1</p>
                </div>
              </div>
            )}

            <Field label="Why did you miss it?">
              <select value={reason} onChange={(e) => setReason(e.target.value)} className="w-full bg-input border border-border rounded-xl px-4 py-3 text-sm focus:border-primary focus:outline-none">
                {reasons.map((r) => <option key={r}>{r}</option>)}
              </select>
            </Field>

            <div className="md:col-span-2">
              <Field label="Screenshot">
                <div className="flex gap-3">
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleScreenshotChange}
                    className="flex-1 bg-input border border-border rounded-xl px-4 py-3 text-sm file:mr-4 file:py-2 file:px-4 file:rounded-lg file:border-0 file:text-sm file:font-semibold file:bg-primary file:text-background"
                  />
                  {screenshot && (
                    <button
                      type="button"
                      onClick={() => setScreenshot('')}
                      className="p-3 hover:bg-input rounded-xl transition"
                    >
                      <X size={18} />
                    </button>
                  )}
                </div>
                {screenshot && (
                  <div className="mt-3 relative inline-block">
                    <button
                      type="button"
                      onClick={() => setLightboxSrc(screenshot)}
                      className="block relative group"
                    >
                      <img
                        src={screenshot}
                        alt="preview"
                        className="max-h-32 rounded-lg border border-border transition group-hover:brightness-75"
                      />
                      <span className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition text-xs font-semibold text-white">
                        Click to expand
                      </span>
                    </button>
                  </div>
                )}
              </Field>
            </div>

            <div className="md:col-span-2">
              <Field label="Notes">
                <textarea
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  rows={3}
                  className="w-full bg-background border border-border rounded-xl px-3 py-2 text-sm resize-none"
                  placeholder="What would you do differently?"
                />
              </Field>
            </div>
          </div>

          <div className="flex items-center gap-3 mt-4">
            <button
              type="button"
              onClick={saveMissed}
              disabled={loading}
              className="rounded-2xl bg-primary px-4 py-3 text-sm font-semibold text-background hover:bg-primary/90 disabled:opacity-50"
            >
              {loading ? 'Logging...' : 'Log missed trade'}
            </button>
            {saved && <span className="text-xs text-[var(--profit)] font-medium">✓ Logged!</span>}
          </div>
        </div>

        {/* Trade log */}
        <div className="bg-card border border-border rounded-3xl p-6">
          <h2 className="text-sm font-bold uppercase tracking-wider text-muted-foreground mb-4">Missed trade log</h2>
          {loading ? (
            <p className="text-sm text-muted-foreground">Loading...</p>
          ) : missed.length === 0 ? (
            <p className="text-sm text-muted-foreground">No missed trades logged yet.</p>
          ) : (
            <div className="space-y-3">
              {missed.map((m) => {
                const isExpanded = expandedId === m.id
                const rr = m.entry && m.sl && m.tp
                  ? (Math.abs(m.tp - m.entry) / Math.abs(m.entry - m.sl)).toFixed(2)
                  : null

                return (
                  <div key={m.id} className="rounded-2xl border border-border overflow-hidden">
                    <button
                      type="button"
                      onClick={() => setExpandedId(isExpanded ? null : m.id)}
                      className="w-full text-left p-4 hover:bg-muted transition"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <div className="flex-1">
                          <div className="flex items-center gap-2 flex-wrap">
                            <p className="font-semibold">{m.pair}</p>
                            <span className={`text-xs px-2 py-1 rounded-lg font-semibold ${m.direction === 'Long' ? 'bg-green-900/30 text-green-400' : 'bg-red-900/30 text-red-400'}`}>
                              {m.direction}
                            </span>
                            {rr && <span className="text-xs text-muted-foreground">{rr}:1 R:R</span>}
                            <span className={`text-xs px-2 py-1 rounded-lg font-semibold ${m.confirmed ? 'bg-green-900/30 text-green-400' : 'bg-yellow-900/30 text-yellow-400'}`}>
                              {m.confirmed ? 'Confirmed' : 'Unconfirmed'}
                            </span>
                          </div>
                          <p className="text-xs text-muted-foreground mt-1">{m.date} · {m.session}</p>
                        </div>
                        <ChevronDown size={18} className={`transition flex-shrink-0 ${isExpanded ? 'rotate-180' : ''}`} />
                      </div>
                    </button>

                    {isExpanded && (
                      <div className="border-t border-border p-4 space-y-4 bg-muted/30">

                        {/* Screenshot */}
                        {m.screenshot && (
                          <div>
                            <p className="text-xs uppercase tracking-wide text-muted-foreground mb-2">Screenshot</p>
                            <button
                              type="button"
                              onClick={() => setLightboxSrc(m.screenshot!)}
                              className="block relative group"
                            >
                              <img
                                src={m.screenshot}
                                alt="trade screenshot"
                                className="max-h-48 rounded-lg border border-border object-cover transition group-hover:brightness-75"
                              />
                              <span className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition text-sm font-semibold text-white gap-1">
                                🔍 Click to expand
                              </span>
                            </button>
                          </div>
                        )}

                        {/* Price levels */}
                        <div className="grid grid-cols-3 gap-3">
                          <div className="bg-input rounded-lg p-3">
                            <p className="text-xs text-muted-foreground mb-1">Entry</p>
                            <p className="font-semibold">{m.entry?.toFixed(5) ?? '—'}</p>
                          </div>
                          <div className="bg-input rounded-lg p-3">
                            <p className="text-xs text-muted-foreground mb-1">Stop Loss</p>
                            <p className="font-semibold">{m.sl?.toFixed(5) ?? '—'}</p>
                          </div>
                          <div className="bg-input rounded-lg p-3">
                            <p className="text-xs text-muted-foreground mb-1">Take Profit</p>
                            <p className="font-semibold">{m.tp?.toFixed(5) ?? '—'}</p>
                          </div>
                        </div>

                        {/* Context */}
                        <div className="grid grid-cols-2 gap-3">
                          <div className="bg-input rounded-lg p-3">
                            <p className="text-xs text-muted-foreground mb-1">Setup</p>
                            <p className="font-semibold text-sm">{m.strategy}</p>
                          </div>
                          <div className="bg-input rounded-lg p-3">
                            <p className="text-xs text-muted-foreground mb-1">Emotional State</p>
                            <p className="font-semibold text-sm">{m.emotional_state ?? '—'}</p>
                          </div>
                        </div>

                        {/* Miss reason */}
                        <div className="bg-red-900/20 border border-red-900/40 rounded-lg p-3">
                          <p className="text-xs text-red-400 font-semibold">Why you missed: {m.reason}</p>
                        </div>

                        {/* Notes */}
                        {m.notes && (
                          <div className="bg-input rounded-lg p-3">
                            <p className="text-xs text-muted-foreground mb-1">Notes</p>
                            <p className="text-sm">{m.notes}</p>
                          </div>
                        )}

                        {/* Confirmed outcome */}
                        {m.confirmed && m.outcome && (
                          <div className="bg-input rounded-lg p-3">
                            <p className="text-xs text-muted-foreground mb-1">Outcome</p>
                            <div className="flex justify-between items-center">
                              <p className="font-semibold">{m.outcome}</p>
                              {m.actual_r !== undefined && (
                                <p className="text-sm">{m.actual_r.toFixed(2)} R</p>
                              )}
                            </div>
                          </div>
                        )}

                        {/* Actions */}
                        <div className="flex gap-2 pt-2">
                          {!m.confirmed && (
                            <button
                              type="button"
                              onClick={() => setConfirmingId(m.id)}
                              className="flex-1 rounded-lg bg-primary px-3 py-2 text-sm font-semibold text-background hover:bg-primary/90"
                            >
                              Confirm Outcome
                            </button>
                          )}
                          <button
                            type="button"
                            onClick={() => handleDeleteTrade(m.id)}
                            className="flex-1 rounded-lg bg-red-900/20 px-3 py-2 text-sm font-semibold text-red-400 hover:bg-red-900/30"
                          >
                            Delete
                          </button>
                        </div>
                      </div>
                    )}
                  </div>
                )
              })}
            </div>
          )}
        </div>

        {/* Reason breakdown chart */}
        {reasonCounts.length > 0 && (
          <div className="bg-card border border-border rounded-3xl p-6">
            <h2 className="text-sm font-bold uppercase tracking-wider text-muted-foreground mb-4">Why I miss trades</h2>
            <div className="space-y-4">
              {(() => {
                const maxCount = reasonCounts[0]?.[1] || 1
                return reasonCounts.map(([label, count]) => (
                  <div key={label}>
                    <div className="flex justify-between text-sm mb-2">
                      <span>{label}</span>
                      <span className="font-semibold">{count}</span>
                    </div>
                    <div className="h-6 bg-muted rounded-lg overflow-hidden">
                      <div
                        className="h-full bg-red-600/80 rounded-lg transition-all duration-500"
                        style={{ width: `${(count / maxCount) * 100}%` }}
                      />
                    </div>
                  </div>
                ))
              })()}
            </div>
          </div>
        )}

        {/* Confirm outcome modal */}
        {confirmingId && (
          <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
            <div className="bg-card border border-border rounded-3xl p-6 max-w-sm w-full">
              <h3 className="text-lg font-bold mb-4">Confirm Outcome</h3>
              <div className="space-y-4">
                <Field label="Outcome">
                  <select
                    value={confirmOutcome}
                    onChange={(e) => setConfirmOutcome(e.target.value)}
                    className="w-full bg-input border border-border rounded-xl px-4 py-3 text-sm focus:border-primary focus:outline-none"
                  >
                    <option value="">Select outcome...</option>
                    <option>Hit TP</option>
                    <option>Hit SL</option>
                    <option>Didn't trigger</option>
                    <option>Still pending</option>
                  </select>
                </Field>
                <Field label="Actual R (optional)">
                  <input
                    type="number"
                    step="0.01"
                    value={confirmActualR}
                    onChange={(e) => setConfirmActualR(e.target.value)}
                    className="w-full bg-input border border-border rounded-xl px-4 py-3 text-sm focus:border-primary focus:outline-none"
                    placeholder="e.g., 1.5"
                  />
                </Field>
              </div>
              <div className="flex gap-2 mt-6">
                <button
                  type="button"
                  onClick={() => setConfirmingId(null)}
                  className="flex-1 rounded-lg border border-border px-4 py-2 text-sm font-semibold hover:bg-muted"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={() => handleConfirmOutcome(confirmingId)}
                  disabled={!confirmOutcome}
                  className="flex-1 rounded-lg bg-primary px-4 py-2 text-sm font-semibold text-background hover:bg-primary/90 disabled:opacity-50"
                >
                  Confirm
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Lightbox */}
        {lightboxSrc && (
          <div
            className="fixed inset-0 bg-black/80 z-50 flex items-center justify-center p-4"
            onClick={() => setLightboxSrc(null)}
          >
            <div
              className="relative max-w-5xl w-full"
              onClick={(e) => e.stopPropagation()}
            >
              <button
                type="button"
                onClick={() => setLightboxSrc(null)}
                className="absolute -top-10 right-0 flex items-center gap-1 text-sm text-white/80 hover:text-white transition"
              >
                <X size={18} /> Close
              </button>
              <img
                src={lightboxSrc}
                alt="trade screenshot fullscreen"
                className="w-full max-h-[85vh] object-contain rounded-xl border border-white/10"
              />
              
                <a href={lightboxSrc}
                download="missedtrade-screenshot.png"
                onClick={(e) => e.stopPropagation()}
                className="mt-3 inline-flex items-center gap-1 text-xs text-white/60 hover:text-white/90 transition"
              >
                ↓ Download screenshot
              </a>
            </div>
          </div>
        )}

      </div>
    </div>
  )
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div>
      <label className="text-xs uppercase tracking-wide text-muted-foreground mb-2 block">{label}</label>
      {children}
    </div>
  )
}