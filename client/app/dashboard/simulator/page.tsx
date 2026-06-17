'use client'

import { useMemo, useState } from 'react'
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts'
import { useTrades } from '@/hooks/use-trades'
import { calcPips } from '@/lib/trade-math'

export default function SimulatorPage() {
  const { trades } = useTrades()
  const [winRate, setWinRate] = useState(50)
  const [avgWin, setAvgWin] = useState(100)
  const [avgLoss, setAvgLoss] = useState(50)
  const [simN, setSimN] = useState(50)
  const [simBal, setSimBal] = useState(10000)
  const [altR, setAltR] = useState(2)

  const sim = useMemo(() => {
    const wr = winRate / 100
    const exp = wr * avgWin - (1 - wr) * avgLoss
    const pf = avgLoss > 0 ? (wr * avgWin) / ((1 - wr) * avgLoss) : 0
    let bal = simBal
    const curve: { i: number; bal: number }[] = [{ i: 0, bal }]
    for (let i = 1; i <= simN; i++) {
      const win = Math.random() < wr
      bal += win ? avgWin : -avgLoss
      curve.push({ i, bal: parseFloat(bal.toFixed(2)) })
    }
    return { exp, pf, final: bal, curve }
  }, [winRate, avgWin, avgLoss, simN, simBal])

  const altResult = useMemo(() => {
    const withSl = trades.filter((t) => t.sl != null && t.entry != null)
    if (!withSl.length) return null
    let wins = 0
    let totalR = 0
    withSl.forEach((t) => {
      const slP = calcPips(t.pair, Math.abs(t.entry - (t.sl as number)))
      const tpP = slP * altR
      const dir = t.direction === 'Long' ? 1 : -1
      const movePips = calcPips(t.pair, dir * (t.exit - t.entry))
      const r = slP > 0 ? movePips / slP : 0
      totalR += Math.min(r, altR)
      if (r >= altR) wins++
    })
    return { wins, total: withSl.length, totalR, wr: (wins / withSl.length) * 100 }
  }, [trades, altR])

  return (
    <div className="min-h-screen bg-background text-foreground p-6">
      <div className="max-w-4xl mx-auto space-y-6">
        <div className="bg-card border border-border rounded-3xl p-6">
          <h1 className="text-2xl font-bold">Performance simulator</h1>
          <p className="text-sm text-muted-foreground mt-2">Adjust win rate, avg win/loss, and trade count to model equity.</p>
          <div className="grid gap-4 md:grid-cols-2 mt-6">
            {[
              { l: 'Win rate (%)', v: winRate, s: setWinRate },
              { l: 'Avg win ($)', v: avgWin, s: setAvgWin },
              { l: 'Avg loss ($)', v: avgLoss, s: setAvgLoss },
              { l: 'Trades to simulate', v: simN, s: setSimN },
              { l: 'Starting balance ($)', v: simBal, s: setSimBal },
            ].map((f) => (
              <div key={f.l}>
                <label className="text-xs text-muted-foreground">{f.l}</label>
                <input type="number" value={f.v} onChange={(e) => f.s(parseFloat(e.target.value) || 0)} className="w-full mt-1 bg-input border border-border rounded-xl px-3 py-2 text-sm" />
              </div>
            ))}
          </div>
          <div className="grid grid-cols-3 gap-3 mt-6 text-center">
            <div className="rounded-2xl bg-muted/20 p-4"><p className="text-xs text-muted-foreground">Expectancy</p><p className="text-xl font-bold">${sim.exp.toFixed(2)}</p></div>
            <div className="rounded-2xl bg-muted/20 p-4"><p className="text-xs text-muted-foreground">Profit factor</p><p className="text-xl font-bold">{sim.pf.toFixed(2)}</p></div>
            <div className="rounded-2xl bg-muted/20 p-4"><p className="text-xs text-muted-foreground">Projected balance</p><p className="text-xl font-bold">${sim.final.toFixed(0)}</p></div>
          </div>
          <div className="h-48 mt-6">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={sim.curve}>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
                <XAxis dataKey="i" tick={{ fontSize: 10 }} />
                <YAxis tick={{ fontSize: 10 }} />
                <Tooltip />
                <Line type="monotone" dataKey="bal" stroke="var(--primary)" dot={false} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="bg-card border border-border rounded-3xl p-6">
          <h2 className="text-lg font-bold">Alternative exit strategy tester</h2>
          <p className="text-sm text-muted-foreground mt-1">What if you used a different R target on historical entries?</p>
          <div className="mt-4">
            <label className="text-xs">Test at R target</label>
            <input type="number" step="0.5" value={altR} onChange={(e) => setAltR(parseFloat(e.target.value) || 2)} className="w-full max-w-[120px] mt-1 bg-input border border-border rounded-xl px-3 py-2 text-sm" />
          </div>
          {altResult ? (
            <p className="mt-4 text-sm">
              At {altR}R target: {altResult.wins}/{altResult.total} would hit ({altResult.wr.toFixed(0)}% WR), total {altResult.totalR.toFixed(1)}R captured vs actual exits.
            </p>
          ) : (
            <p className="mt-4 text-sm text-muted-foreground">Log trades with SL to test alternative exits.</p>
          )}
        </div>
      </div>
    </div>
  )
}
