'use client'

import { useMemo } from 'react'
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, ScatterChart, Scatter } from 'recharts'
import { useTrades } from '@/hooks/use-trades'
import { fxStats, groupStats, pct1, rTxt } from '@/lib/trade-math'

const dowLabels = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']

export default function AnalyticsPage() {
  const { trades } = useTrades()
  const stats = useMemo(() => fxStats(trades), [trades])

  const byStrategy = useMemo(() => {
    const g = groupStats(trades, (t) => t.strategy)
    return g.map((x) => ({ label: x.label, pnl: x.netPnl }))
  }, [trades])

  const byDow = useMemo(() => {
    const buckets = Array(7).fill(0).map((_, i) => ({ label: dowLabels[i], pnl: 0 }))
    trades.forEach((t) => {
      const d = new Date(t.date + 'T12:00:00').getDay()
      buckets[d].pnl += t.pnl
    })
    return buckets
  }, [trades])

  const wrByPair = useMemo(() => {
    return groupStats(trades, (t) => t.pair).map((g) => ({
      label: g.label,
      wr: g.decided ? g.winRate : 0,
    }))
  }, [trades])

  const holdScatter = useMemo(
    () =>
      trades
        .filter((t) => t.durationMin != null)
        .map((t) => ({ x: t.durationMin as number, y: t.pnl, pair: t.pair })),
    [trades]
  )

  let maxWinStreak = 0
  let maxLossStreak = 0
  let winRun = 0
  let lossRun = 0
  const chrono = [...trades].sort((a, b) => (a.date > b.date ? 1 : -1))
  chrono.forEach((t) => {
    if (t.pnl > 0) {
      winRun++
      lossRun = 0
      maxWinStreak = Math.max(maxWinStreak, winRun)
    } else if (t.pnl < 0) {
      lossRun++
      winRun = 0
      maxLossStreak = Math.max(maxLossStreak, lossRun)
    }
  })

  const metrics = [
    { label: 'Total P&L', value: `$${stats.netPnl.toFixed(0)}` },
    { label: 'Win rate', value: stats.decided ? pct1(stats.winRate) : '—' },
    { label: 'Expectancy', value: stats.rCount ? rTxt(stats.expectancyR) : '—' },
    { label: 'Profit factor', value: stats.profitFactor.toFixed(2) },
    { label: 'Max win streak', value: String(maxWinStreak) },
    { label: 'Max loss streak', value: String(maxLossStreak) },
  ]

  return (
    <div className="min-h-screen bg-background text-foreground p-6">
      <div className="max-w-6xl mx-auto space-y-6">
        <h1 className="text-2xl font-bold">Analytics</h1>

        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3">
          {metrics.map((m) => (
            <div key={m.label} className="bg-card border border-border rounded-2xl p-4">
              <p className="text-[10px] uppercase text-muted-foreground">{m.label}</p>
              <p className="text-lg font-semibold mt-1">{m.value}</p>
            </div>
          ))}
        </div>

        <div className="grid gap-6 lg:grid-cols-2">
          <ChartCard title="P&L by strategy">
            <BarChart data={byStrategy.length ? byStrategy : [{ label: '—', pnl: 0 }]}>
              <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
              <XAxis dataKey="label" tick={{ fontSize: 10 }} />
              <YAxis tick={{ fontSize: 10 }} />
              <Tooltip />
              <Bar dataKey="pnl" fill="var(--primary)" radius={4} />
            </BarChart>
          </ChartCard>
          <ChartCard title="P&L by day of week">
            <BarChart data={byDow}>
              <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
              <XAxis dataKey="label" tick={{ fontSize: 10 }} />
              <YAxis tick={{ fontSize: 10 }} />
              <Tooltip />
              <Bar dataKey="pnl" fill="var(--info)" radius={4} />
            </BarChart>
          </ChartCard>
          <ChartCard title="Win rate by pair">
            <BarChart data={wrByPair.length ? wrByPair : [{ label: '—', wr: 0 }]}>
              <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
              <XAxis dataKey="label" tick={{ fontSize: 10 }} />
              <YAxis tick={{ fontSize: 10 }} domain={[0, 100]} />
              <Tooltip />
              <Bar dataKey="wr" fill="var(--warning)" radius={4} />
            </BarChart>
          </ChartCard>
          <ChartCard title="Holding time vs P&L">
            {holdScatter.length ? (
              <ScatterChart>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
                <XAxis type="number" dataKey="x" name="Minutes" tick={{ fontSize: 10 }} />
                <YAxis type="number" dataKey="y" name="P&L" tick={{ fontSize: 10 }} />
                <Tooltip cursor={{ strokeDasharray: '3 3' }} />
                <Scatter data={holdScatter} fill="var(--primary)" />
              </ScatterChart>
            ) : (
              <p className="text-sm text-muted-foreground text-center py-16">Log trade duration to see this chart.</p>
            )}
          </ChartCard>
        </div>

        <div className="bg-card border border-border rounded-3xl p-6">
          <h2 className="text-sm font-bold uppercase text-muted-foreground mb-3">Streak analysis</h2>
          <p className="text-sm">Longest winning streak: <strong>{maxWinStreak}</strong> trades</p>
          <p className="text-sm mt-1">Longest losing streak: <strong>{maxLossStreak}</strong> trades</p>
        </div>
      </div>
    </div>
  )
}

function ChartCard({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="bg-card border border-border rounded-3xl p-5">
      <h3 className="text-xs font-bold uppercase text-muted-foreground mb-4">{title}</h3>
      <div className="h-44">
        <ResponsiveContainer width="100%" height="100%">
          {children as React.ReactElement}
        </ResponsiveContainer>
      </div>
    </div>
  )
}
