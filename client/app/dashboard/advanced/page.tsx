'use client'

import { useMemo, useState } from 'react'
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts'
import { useTrades } from '@/hooks/use-trades'
import { estimateRiskOfRuin, fxStats, mean } from '@/lib/trade-math'

function stdevArr(arr: number[]): number {
  if (arr.length < 2) return 0
  const m = mean(arr)
  return Math.sqrt(arr.reduce((s, x) => s + (x - m) ** 2, 0) / (arr.length - 1))
}

export default function AdvancedPage() {
  const { trades } = useTrades()
  const stats = useMemo(() => fxStats(trades), [trades])
  const [bankrollR, setBankrollR] = useState(20)
  const [horizon, setHorizon] = useState(200)

  const ror = useMemo(
    () => estimateRiskOfRuin(stats, bankrollR, 500, horizon),
    [stats, bankrollR, horizon]
  )

  const rDist = useMemo(() => {
    const buckets: Record<string, number> = {}
    stats.rArr.forEach((r) => {
      const b = r >= 0 ? `+${Math.floor(r)}R` : `${Math.ceil(r)}R`
      buckets[b] = (buckets[b] || 0) + 1
    })
    return Object.entries(buckets).map(([label, count]) => ({ label, count }))
  }, [stats.rArr])

  if (stats.rArr.length < 2) {
    return (
      <div className="min-h-screen bg-background p-6">
        <div className="max-w-4xl mx-auto bg-card border border-border rounded-3xl p-8 text-center">
          <h1 className="text-2xl font-bold">Advanced statistics</h1>
          <p className="text-sm text-muted-foreground mt-4">Log trades with stop losses to compute advanced statistics.</p>
        </div>
      </div>
    )
  }

  const sharpeLike = stdevArr(stats.rArr) > 0 ? mean(stats.rArr) / stdevArr(stats.rArr) : 0

  return (
    <div className="min-h-screen bg-background text-foreground p-6">
      <div className="max-w-5xl mx-auto space-y-6">
        <h1 className="text-2xl font-bold">Advanced statistics</h1>
        <p className="text-sm text-muted-foreground">Secondary metrics — expectancy and profit factor remain primary.</p>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
          {[
            { l: 'Std dev (R)', v: stdevArr(stats.rArr).toFixed(2) },
            { l: 'Sharpe-like (R)', v: sharpeLike.toFixed(2) },
            { l: 'Max R win', v: `+${stats.maxWinR.toFixed(2)}` },
            { l: 'Max R loss', v: stats.maxLossR.toFixed(2) },
          ].map((m) => (
            <div key={m.l} className="bg-card border border-border rounded-2xl p-4">
              <p className="text-xs text-muted-foreground">{m.l}</p>
              <p className="text-xl font-semibold mt-1">{m.v}</p>
            </div>
          ))}
        </div>

        <div className="bg-card border border-border rounded-3xl p-6">
          <h2 className="text-sm font-bold uppercase text-muted-foreground mb-4">R-multiple distribution</h2>
          <div className="h-48">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={rDist}>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
                <XAxis dataKey="label" tick={{ fontSize: 10 }} />
                <YAxis tick={{ fontSize: 10 }} allowDecimals={false} />
                <Tooltip />
                <Bar dataKey="count" fill="var(--primary)" radius={4} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="bg-card border border-border rounded-3xl p-6">
          <h2 className="text-sm font-bold uppercase text-muted-foreground mb-4">Risk of ruin — Monte Carlo</h2>
          <div className="grid gap-4 md:grid-cols-2 mb-4">
            <div>
              <label className="text-xs">Bankroll (in R units)</label>
              <input type="number" value={bankrollR} onChange={(e) => setBankrollR(parseInt(e.target.value, 10) || 20)} className="w-full mt-1 bg-input border border-border rounded-xl px-3 py-2 text-sm" />
            </div>
            <div>
              <label className="text-xs">Horizon (trades)</label>
              <input type="number" value={horizon} onChange={(e) => setHorizon(parseInt(e.target.value, 10) || 200)} className="w-full mt-1 bg-input border border-border rounded-xl px-3 py-2 text-sm" />
            </div>
          </div>
          <p className="text-3xl font-bold text-center">{ror != null ? `${ror.toFixed(1)}%` : '—'}</p>
          <p className="text-xs text-center text-muted-foreground mt-2">Probability of hitting -{bankrollR}R before horizon ends (500 runs)</p>
        </div>
      </div>
    </div>
  )
}
