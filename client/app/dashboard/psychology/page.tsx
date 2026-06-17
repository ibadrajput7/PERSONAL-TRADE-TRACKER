'use client'

import { useMemo, useState } from 'react'
import { Brain } from 'lucide-react'
import { PageTabs } from '@/components/shared/page-tabs'
import { useTrades } from '@/hooks/use-trades'
import type { PsychJournalEntry, SessionReview } from '@/lib/types'
import { fxStats, groupStats, mean, pct1, rTxt } from '@/lib/trade-math'

const tabs = [
  { id: 'overview', label: '📊 Overview' },
  { id: 'emotions', label: '🧠 Emotions' },
  { id: 'biases', label: '⚠️ Biases' },
  { id: 'journal', label: '📓 Psych Journal' },
  { id: 'review', label: '🔍 Session Review' },
  { id: 'triggers', label: '🔥 Triggers' },
]

const emotionWheel = ['Grounded', 'Focused', 'Confident', 'Calm', 'Hopeful', 'Curious', 'Excited', 'Anxious', 'Fearful', 'Greedy', 'FOMO', 'Revenge', 'Frustrated', 'Overconfident', 'Bored', 'Tired']

const biasDefs = [
  { id: 'la', name: 'Loss Aversion', desc: 'You hold losing trades too long or close winners too early out of fear.' },
  { id: 'cb', name: 'Confirmation Bias', desc: 'You only look for information that supports your existing trade idea.' },
  { id: 'rb', name: 'Recency Bias', desc: 'After a losing streak you trade smaller; after wins you overtrade.' },
  { id: 'gf', name: "Gambler's Fallacy", desc: 'You feel a win is due after losses, or must lose after wins.' },
  { id: 'oc', name: 'Overconfidence Bias', desc: 'After a winning streak you increase risk or skip checklist steps.' },
  { id: 'ab', name: 'Anchoring Bias', desc: 'You stay anchored to entry price instead of current price action.' },
  { id: 'hb', name: 'Hindsight Bias', desc: 'After the outcome you say "I knew it" — blocking honest review.' },
  { id: 'fomo', name: 'FOMO', desc: 'You chase price after missing the entry zone.' },
  { id: 'sc', name: 'Sunk Cost Fallacy', desc: 'You hold losers because of time/money already invested.' },
  { id: 'sq', name: 'Status Quo Bias', desc: 'You avoid adapting when market conditions require change.' },
]

const triggerDefs = [
  { id: 'trig-revenge', label: 'Revenge traded today', color: 'var(--loss)' },
  { id: 'trig-overtrade', label: 'Overtraded / forced a setup', color: 'var(--loss)' },
  { id: 'trig-fomo', label: 'Chased a missed entry (FOMO)', color: 'var(--loss)' },
  { id: 'trig-stop', label: 'Moved / widened my stop loss', color: 'var(--warning)' },
  { id: 'trig-earlyclose', label: 'Closed winner too early (fear)', color: 'var(--warning)' },
  { id: 'trig-pnl', label: 'Watched P&L constantly', color: 'var(--warning)' },
  { id: 'trig-hesit', label: 'Skipped a valid setup (hesitation)', color: 'var(--profit)' },
  { id: 'trig-news', label: 'Reacted to news without a plan', color: 'var(--profit)' },
]

export default function PsychologyPage() {
  const [active, setActive] = useState('overview')
  const { trades } = useTrades()
  const stats = useMemo(() => fxStats(trades), [trades])
  const byMood = useMemo(() => groupStats(trades, (t) => t.mood, 1), [trades])

  const [journals, setJournals] = useState<PsychJournalEntry[]>([])
  const [sessionReviews, setSessionReviews] = useState<SessionReview[]>([])
  const [biasData, setBiasData] = useState<Record<string, number>>({})
  const [triggers, setTriggers] = useState<Record<string, boolean>>({})

  const [clarity, setClarity] = useState(7)
  const [control, setControl] = useState(7)
  const [focus, setFocus] = useState(7)
  const [stress, setStress] = useState(3)
  const [sleep, setSleep] = useState(7)
  const [pressure, setPressure] = useState(2)
  const [activeEmotions, setActiveEmotions] = useState<string[]>([])

  const [pjChallenge, setPjChallenge] = useState('')
  const [pjBehavior, setPjBehavior] = useState('')
  const [pjTomorrow, setPjTomorrow] = useState('')
  const [pjGood, setPjGood] = useState('')
  const [pjDate, setPjDate] = useState(new Date().toISOString().slice(0, 10))
  const [pjGrade, setPjGrade] = useState('B')

  const [sr, setSr] = useState({ q1: '', q2: '', q3: '', q4: '', pre: 7, mid: 7, post: 7, q6: '', score: 7 })

  const psychScore = useMemo(() => {
    const raw = (clarity + control + focus + (11 - stress) + sleep + (11 - pressure)) / 6
    return Math.round(raw * 10)
  }, [clarity, control, focus, stress, sleep, pressure])

  const psychMsg = psychScore >= 75 ? 'Good to trade' : psychScore >= 55 ? 'Proceed with caution' : 'Consider stepping away'

  function saveJournal() {
    setJournals((prev) => [
      { id: Date.now(), date: pjDate, challenge: pjChallenge, behavior: pjBehavior, tomorrow: pjTomorrow, good: pjGood, grade: pjGrade },
      ...prev,
    ])
    setPjChallenge('')
    setPjBehavior('')
    setPjTomorrow('')
    setPjGood('')
  }

  function saveSessionReview() {
    setSessionReviews((prev) => [
      { id: Date.now(), date: new Date().toISOString().slice(0, 10), ...sr },
      ...prev,
    ])
  }

  return (
    <div className="min-h-screen bg-background text-foreground p-6">
      <div className="max-w-5xl mx-auto">
        <div className="flex items-center gap-2 mb-4">
          <Brain className="w-8 h-8 text-primary" />
          <h1 className="text-2xl font-bold">Psychology</h1>
        </div>
        <PageTabs tabs={tabs} active={active} onChange={setActive} />

        {active === 'overview' && (
          <div className="space-y-6">
            <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
              {[
                { l: 'Trades logged', v: String(stats.n) },
                { l: 'Avg discipline', v: trades.length ? mean(trades.map((t) => t.discipline || 7)).toFixed(1) : '—' },
                { l: 'Rule breaks', v: String(trades.filter((t) => t.followedPlan === 'No').length) },
                { l: 'Expectancy', v: stats.rCount ? rTxt(stats.expectancyR) : '—' },
              ].map((m) => (
                <div key={m.l} className="bg-card border border-border rounded-2xl p-4">
                  <p className="text-xs text-muted-foreground uppercase">{m.l}</p>
                  <p className="text-xl font-semibold mt-1">{m.v}</p>
                </div>
              ))}
            </div>
            <div className="bg-card border border-border rounded-3xl p-6">
              <h3 className="text-sm font-bold uppercase text-muted-foreground mb-3">Emotional state heatmap</h3>
              <p className="text-xs text-muted-foreground mb-4">Win rate by mood across logged trades.</p>
              {byMood.length === 0 ? (
                <p className="text-sm text-muted-foreground">Log trades with mood to see patterns.</p>
              ) : (
                <div className="space-y-2">
                  {byMood.map((g) => (
                    <div key={g.label} className="flex justify-between text-sm border-b border-border py-2">
                      <span>{g.label}</span>
                      <span>{g.decided ? pct1(g.winRate) : '—'} · {rTxt(g.expectancyR)} · {g.n} trades</span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}

        {active === 'emotions' && (
          <div className="space-y-6">
            <div className="bg-card border border-border rounded-3xl p-6">
              <h3 className="text-sm font-bold uppercase text-muted-foreground mb-4">Pre-session emotional check-in</h3>
              <div className="grid gap-4 md:grid-cols-2">
                {[
                  { l: 'Mental clarity', v: clarity, s: setClarity },
                  { l: 'Emotional control', v: control, s: setControl },
                  { l: 'Focus level', v: focus, s: setFocus },
                  { l: 'Stress level', v: stress, s: setStress },
                  { l: 'Sleep quality', v: sleep, s: setSleep },
                  { l: 'Financial pressure', v: pressure, s: setPressure },
                ].map((row) => (
                  <div key={row.l}>
                    <div className="flex justify-between text-xs mb-1"><span>{row.l}</span><span>{row.v}</span></div>
                    <input type="range" min={1} max={10} value={row.v} onChange={(e) => row.s(parseInt(e.target.value, 10))} className="w-full" />
                  </div>
                ))}
              </div>
              <div className="flex items-center gap-4 mt-6 p-4 rounded-2xl bg-muted/20">
                <div className="text-3xl font-bold text-primary">{psychScore}</div>
                <div>
                  <p className="font-semibold">{psychMsg}</p>
                  <p className="text-xs text-muted-foreground">Readiness score from your sliders</p>
                </div>
              </div>
            </div>
            <div className="bg-card border border-border rounded-3xl p-6">
              <h3 className="text-sm font-bold uppercase text-muted-foreground mb-3">Emotion selector</h3>
              <div className="grid grid-cols-4 md:grid-cols-8 gap-2">
                {emotionWheel.map((emo) => (
                  <button
                    key={emo}
                    type="button"
                    onClick={() =>
                      setActiveEmotions((prev) =>
                        prev.includes(emo) ? prev.filter((e) => e !== emo) : [...prev, emo]
                      )
                    }
                    className={`rounded-xl border px-2 py-2 text-[10px] ${
                      activeEmotions.includes(emo) ? 'border-primary bg-primary/10' : 'border-border'
                    }`}
                  >
                    {emo}
                  </button>
                ))}
              </div>
              {activeEmotions.some((e) => ['FOMO', 'Revenge', 'Greedy', 'Fearful'].includes(e)) && (
                <p className="mt-3 text-xs text-[var(--loss)] border-l-2 border-[var(--loss)] pl-3">
                  High-risk emotions selected. Consider pausing until state improves.
                </p>
              )}
            </div>
          </div>
        )}

        {active === 'biases' && (
          <div className="bg-card border border-border rounded-3xl p-6 space-y-4">
            {biasDefs.map((b) => (
              <div key={b.id} className="rounded-2xl border border-border p-4">
                <p className="font-semibold text-sm">{b.name}</p>
                <p className="text-xs text-muted-foreground mt-1">{b.desc}</p>
                <div className="flex items-center gap-3 mt-2">
                  <input
                    type="range"
                    min={0}
                    max={10}
                    value={biasData[b.id] ?? 5}
                    onChange={(e) => setBiasData((prev) => ({ ...prev, [b.id]: parseInt(e.target.value, 10) }))}
                    className="flex-1"
                  />
                  <span className="text-sm w-6">{biasData[b.id] ?? 5}</span>
                </div>
              </div>
            ))}
          </div>
        )}

        {active === 'journal' && (
          <div className="space-y-6">
            <div className="bg-card border border-border rounded-3xl p-6 space-y-3">
              <textarea className="w-full bg-input border border-border rounded-xl p-3 text-sm" placeholder="Today's biggest mental challenge" value={pjChallenge} onChange={(e) => setPjChallenge(e.target.value)} rows={2} />
              <textarea className="w-full bg-input border border-border rounded-xl p-3 text-sm" placeholder="What I noticed about my behavior today" value={pjBehavior} onChange={(e) => setPjBehavior(e.target.value)} rows={2} />
              <textarea className="w-full bg-input border border-border rounded-xl p-3 text-sm" placeholder="What I want to do differently tomorrow" value={pjTomorrow} onChange={(e) => setPjTomorrow(e.target.value)} rows={2} />
              <textarea className="w-full bg-input border border-border rounded-xl p-3 text-sm" placeholder="One thing I did well psychologically today" value={pjGood} onChange={(e) => setPjGood(e.target.value)} rows={2} />
              <div className="flex gap-3">
                <input type="date" value={pjDate} onChange={(e) => setPjDate(e.target.value)} className="bg-input border border-border rounded-xl px-3 py-2 text-sm" />
                <select value={pjGrade} onChange={(e) => setPjGrade(e.target.value)} className="bg-input border border-border rounded-xl px-3 py-2 text-sm">
                  <option value="A">A — Peak state</option>
                  <option value="B">B — Good enough</option>
                  <option value="C">C — Below par</option>
                  <option value="D">D — Should not have traded</option>
                </select>
              </div>
              <button type="button" onClick={saveJournal} className="rounded-2xl bg-primary px-4 py-2 text-sm font-semibold text-background">Save journal entry</button>
            </div>
            <div className="bg-card border border-border rounded-3xl p-6">
              <h3 className="text-sm font-bold uppercase text-muted-foreground mb-3">Journal history</h3>
              {journals.length === 0 ? (
                <p className="text-sm text-muted-foreground">No entries yet.</p>
              ) : (
                journals.map((j) => (
                  <div key={j.id} className="border-b border-border py-3 text-sm">
                    <p className="font-semibold">{j.date} · Grade {j.grade}</p>
                    <p className="text-muted-foreground mt-1">{j.challenge}</p>
                  </div>
                ))
              )}
            </div>
          </div>
        )}

        {active === 'review' && (
          <div className="space-y-6">
            <div className="bg-card border border-border rounded-3xl p-6 space-y-4">
              {[
                { k: 'q1', l: 'Did you feel pressure to make money today before you started?' },
                { k: 'q2', l: 'Were you fully present, or distracted?' },
                { k: 'q3', l: 'Did you experience any tilt? What triggered it?' },
                { k: 'q4', l: 'Was there a moment you wanted to break a rule? Did you?' },
                { k: 'q6', l: 'Primary takeaway for tomorrow' },
              ].map((item) => (
                <div key={item.k}>
                  <p className="text-sm mb-1">{item.l}</p>
                  <textarea
                    className="w-full bg-input border border-border rounded-xl p-3 text-sm"
                    rows={2}
                    value={sr[item.k as keyof typeof sr] as string}
                    onChange={(e) => setSr((prev) => ({ ...prev, [item.k]: e.target.value }))}
                  />
                </div>
              ))}
              <div className="grid grid-cols-3 gap-2">
                {(['pre', 'mid', 'post'] as const).map((k) => (
                  <div key={k}>
                    <label className="text-xs capitalize">{k}-session</label>
                    <input type="number" min={1} max={10} value={sr[k]} onChange={(e) => setSr((prev) => ({ ...prev, [k]: parseInt(e.target.value, 10) }))} className="w-full bg-input border border-border rounded-xl px-2 py-1 text-sm mt-1" />
                  </div>
                ))}
              </div>
              <div>
                <label className="text-xs">Overall session score</label>
                <input type="range" min={1} max={10} value={sr.score} onChange={(e) => setSr((prev) => ({ ...prev, score: parseInt(e.target.value, 10) }))} className="w-full" />
              </div>
              <button type="button" onClick={saveSessionReview} className="rounded-2xl bg-primary px-4 py-2 text-sm font-semibold text-background">Save session review</button>
            </div>
            {sessionReviews.length > 0 && (
              <div className="bg-card border border-border rounded-3xl p-6">
                <h3 className="text-sm font-bold uppercase text-muted-foreground mb-3">History</h3>
                {sessionReviews.slice(0, 5).map((r) => (
                  <p key={r.id} className="text-sm border-b border-border py-2">{r.date} — score {r.score}/10</p>
                ))}
              </div>
            )}
          </div>
        )}

        {active === 'triggers' && (
          <div className="space-y-6">
            <div className="bg-card border border-border rounded-3xl p-6">
              <p className="text-sm text-muted-foreground mb-4">Awareness library — rate your exposure and track today.</p>
              {triggerDefs.map((t) => (
                <label key={t.id} className="flex items-center justify-between py-3 border-b border-border cursor-pointer">
                  <span className="text-sm">{t.label}</span>
                  <input
                    type="checkbox"
                    checked={!!triggers[t.id]}
                    onChange={() => setTriggers((prev) => ({ ...prev, [t.id]: !prev[t.id] }))}
                  />
                </label>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
