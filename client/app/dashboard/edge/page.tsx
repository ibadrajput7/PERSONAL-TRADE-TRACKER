'use client'

import { useMemo } from 'react'
import { useTrades } from '@/hooks/use-trades'
import { fxStats, groupStats, rTxt } from '@/lib/trade-math'

function BreakdownTable({ groups, emptyMsg }: { groups: ReturnType<typeof groupStats>; emptyMsg: string }) {
  if (!groups.length) return <p className="text-sm text-muted-foreground">{emptyMsg}</p>
  return (
    <div className="space-y-2">
      {groups.map((g) => (
        <div key={g.label} className="flex justify-between text-sm border-b border-border py-2">
          <span>{g.label}</span>
          <span className="text-muted-foreground">{rTxt(g.expectancyR)} · {g.n} trades · {g.decided ? `${g.winRate.toFixed(0)}% WR` : ''}</span>
        </div>
      ))}
    </div>
  )
}

export default function EdgeFinderPage() {
  const { trades } = useTrades()
  const stats = useMemo(() => fxStats(trades), [trades])
  const bySetup = useMemo(() => groupStats(trades, (t) => t.linkedSetupName || t.strategy, 2), [trades])
  const byPair = useMemo(() => groupStats(trades, (t) => t.pair, 2), [trades])
  const bySession = useMemo(() => groupStats(trades, (t) => t.session, 2), [trades])
  const byMarket = useMemo(() => groupStats(trades, (t) => t.trendState, 2), [trades])
  const byMood = useMemo(() => groupStats(trades, (t) => t.mood, 2), [trades])
  const byGrade = useMemo(() => groupStats(trades, (t) => t.tradeGrade, 2), [trades])
  const bySource = useMemo(() => groupStats(trades, (t) => t.tradeSource, 2), [trades])

  const mistakes = useMemo(() => {
    const counts: Record<string, { n: number; rSum: number }> = {}
    trades.forEach((t) => {
      if (!t.mistake || t.mistake === 'None') return
      if (!counts[t.mistake]) counts[t.mistake] = { n: 0, rSum: 0 }
      counts[t.mistake].n++
      counts[t.mistake].rSum += t.r ?? 0
    })
    return Object.entries(counts).sort((a, b) => a[1].rSum - b[1].rSum)
  }, [trades])

  if (trades.length < 5) {
    return (
      <div className="min-h-screen bg-background p-6">
        <div className="max-w-4xl mx-auto bg-card border border-border rounded-3xl p-8 text-center">
          <h1 className="text-2xl font-bold">Edge finder</h1>
          <p className="text-sm text-muted-foreground mt-4">Log at least 5 trades to generate your edge analysis.</p>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-background text-foreground p-6">
      <div className="max-w-5xl mx-auto space-y-6">
        <div>
          <h1 className="text-2xl font-bold">Edge verdicts</h1>
          <p className="text-sm text-muted-foreground mt-1">Computed in R-multiples from your full history.</p>
        </div>

        <div className="bg-card border border-border rounded-3xl p-6">
          <p className="text-3xl font-bold tnum">{stats.rCount ? rTxt(stats.expectancyR) : '—'}</p>
          <p className="text-sm text-muted-foreground mt-1">Overall expectancy per trade</p>
        </div>

        <Section title="Setup ranking">
          <BreakdownTable groups={bySetup} emptyMsg="No setups with enough trades yet." />
        </Section>

        <Section title="Costly mistakes leaderboard">
          {mistakes.length === 0 ? (
            <p className="text-sm text-muted-foreground">No mistakes logged yet.</p>
          ) : (
            mistakes.map(([name, data]) => (
              <p key={name} className="text-sm py-2 border-b border-border flex justify-between">
                <span>{name}</span>
                <span>{data.n}× · {rTxt(data.rSum)} total</span>
              </p>
            ))
          )}
        </Section>

        <div className="grid gap-6 lg:grid-cols-2">
          <Section title="Playbook compliance"><BreakdownTable groups={bySource} emptyMsg="Tag trade source on trades." /></Section>
          <Section title="Trade grade quality"><BreakdownTable groups={byGrade} emptyMsg="Set trade grade when logging." /></Section>
          <Section title="Expectancy by pair"><BreakdownTable groups={byPair} emptyMsg="—" /></Section>
          <Section title="Expectancy by session"><BreakdownTable groups={bySession} emptyMsg="—" /></Section>
          <Section title="Expectancy by market condition"><BreakdownTable groups={byMarket} emptyMsg="Capture trend state on trades." /></Section>
          <Section title="Mood vs expectancy"><BreakdownTable groups={byMood} emptyMsg="Log mood on trades." /></Section>
        </div>
      </div>
    </div>
  )
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="bg-card border border-border rounded-3xl p-6">
      <h2 className="text-sm font-bold uppercase tracking-wider text-muted-foreground mb-4">{title}</h2>
      {children}
    </div>
  )
}
