'use client'

import { useMemo, useState } from 'react'
import { useTrades } from '@/hooks/use-trades'
import { fxStats } from '@/lib/trade-math'

type DayAgg = { pnl: number; trades: number }

function dayClass(pnl: number, trades: number): string {
  if (!trades) return 'bg-muted/30 text-muted-foreground'
  if (pnl >= 200) return 'bg-[var(--profit)] text-background'
  if (pnl > 0) return 'bg-[var(--profit)]/30 text-[var(--profit-dark)]'
  if (pnl <= -200) return 'bg-[var(--loss)] text-background'
  if (pnl < 0) return 'bg-[var(--loss)]/30 text-[var(--loss-dark)]'
  return 'bg-muted/50'
}

export default function CalendarPage() {
  const { trades } = useTrades()
  const [year, setYear] = useState(new Date().getFullYear())
  const [month, setMonth] = useState(new Date().getMonth())

  const byDay = useMemo(() => {
    const map: Record<string, DayAgg> = {}
    trades.forEach((t) => {
      if (!map[t.date]) map[t.date] = { pnl: 0, trades: 0 }
      map[t.date].pnl += t.pnl
      map[t.date].trades++
    })
    return map
  }, [trades])

  const monthTrades = useMemo(
    () => trades.filter((t) => {
      const [y, m] = t.date.split('-').map(Number)
      return y === year && m - 1 === month
    }),
    [trades, year, month]
  )

  const monthStats = useMemo(() => fxStats(monthTrades), [monthTrades])

  const grid = useMemo(() => {
    const first = new Date(year, month, 1)
    const startPad = first.getDay()
    const daysInMonth = new Date(year, month + 1, 0).getDate()
    const cells: ({ day: number; key: string } | null)[] = []
    for (let i = 0; i < startPad; i++) cells.push(null)
    for (let d = 1; d <= daysInMonth; d++) {
      const key = `${year}-${String(month + 1).padStart(2, '0')}-${String(d).padStart(2, '0')}`
      cells.push({ day: d, key })
    }
    return cells
  }, [year, month])

  const label = new Date(year, month).toLocaleString('default', { month: 'long', year: 'numeric' })

  function chMo(delta: number) {
    let m = month + delta
    let y = year
    if (m < 0) { m = 11; y-- }
    if (m > 11) { m = 0; y++ }
    setMonth(m)
    setYear(y)
  }

  return (
    <div className="min-h-screen bg-background text-foreground p-6">
      <div className="max-w-4xl mx-auto space-y-6">
        <h1 className="text-2xl font-bold">Calendar</h1>

        <div className="bg-card border border-border rounded-3xl p-6">
          <div className="flex items-center justify-between mb-4">
            <button type="button" onClick={() => chMo(-1)} className="text-xl px-2">←</button>
            <span className="font-medium">{label}</span>
            <button type="button" onClick={() => chMo(1)} className="text-xl px-2">→</button>
          </div>
          <div className="grid grid-cols-7 gap-1 text-center text-[10px] text-muted-foreground mb-2">
            {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map((d) => (
              <div key={d}>{d}</div>
            ))}
          </div>
          <div className="grid grid-cols-7 gap-1">
            {grid.map((cell, i) =>
              cell ? (
                <div
                  key={cell.key}
                  className={`min-h-[52px] rounded-md p-1 text-[10px] flex flex-col justify-between ${dayClass(byDay[cell.key]?.pnl ?? 0, byDay[cell.key]?.trades ?? 0)}`}
                >
                  <span>{cell.day}</span>
                  {byDay[cell.key] && (
                    <span className="font-semibold tnum">${byDay[cell.key].pnl.toFixed(0)}</span>
                  )}
                </div>
              ) : (
                <div key={`pad-${i}`} />
              )
            )}
          </div>
          <div className="flex flex-wrap gap-3 mt-4 text-[11px] text-muted-foreground">
            <span>■ Big win</span>
            <span>■ Win</span>
            <span>■ Loss</span>
            <span>■ Big loss</span>
          </div>
        </div>

        <div className="bg-card border border-border rounded-3xl p-6">
          <h2 className="text-sm font-bold uppercase text-muted-foreground mb-4">Monthly summary</h2>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
            <div><p className="text-muted-foreground">Trades</p><p className="text-xl font-semibold">{monthStats.n}</p></div>
            <div><p className="text-muted-foreground">Net P&L</p><p className="text-xl font-semibold">${monthStats.netPnl.toFixed(0)}</p></div>
            <div><p className="text-muted-foreground">Win rate</p><p className="text-xl font-semibold">{monthStats.decided ? `${monthStats.winRate.toFixed(0)}%` : '—'}</p></div>
            <div><p className="text-muted-foreground">Trading days</p><p className="text-xl font-semibold">{Object.keys(byDay).filter((k) => k.startsWith(`${year}-${String(month + 1).padStart(2, '0')}`)).length}</p></div>
          </div>
        </div>
      </div>
    </div>
  )
}
