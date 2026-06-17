'use client'

import { useMemo, useState, useEffect, useRef } from 'react'

declare global {
  interface Window { Chart: any }
}

const FOREX_PAIRS = [
  { label: 'EUR/USD', value: 'EUR/USD', type: 'forex', pipPos: 4 },
  { label: 'GBP/USD', value: 'GBP/USD', type: 'forex', pipPos: 4 },
  { label: 'AUD/USD', value: 'AUD/USD', type: 'forex', pipPos: 4 },
  { label: 'NZD/USD', value: 'NZD/USD', type: 'forex', pipPos: 4 },
  { label: 'USD/CAD', value: 'USD/CAD', type: 'forex', pipPos: 4 },
  { label: 'USD/CHF', value: 'USD/CHF', type: 'forex', pipPos: 4 },
  { label: 'EUR/GBP', value: 'EUR/GBP', type: 'forex', pipPos: 4 },
  { label: 'EUR/JPY', value: 'EUR/JPY', type: 'jpy', pipPos: 2 },
  { label: 'GBP/JPY', value: 'GBP/JPY', type: 'jpy', pipPos: 2 },
  { label: 'USD/JPY', value: 'USD/JPY', type: 'jpy', pipPos: 2 },
  { label: 'AUD/JPY', value: 'AUD/JPY', type: 'jpy', pipPos: 2 },
  { label: 'XAU/USD', value: 'XAU/USD', type: 'gold', pipPos: 1 },
  { label: 'XAG/USD', value: 'XAG/USD', type: 'silver', pipPos: 3 },
  { label: 'US30',    value: 'US30',    type: 'index', pipPos: 0 },
  { label: 'NAS100',  value: 'NAS100',  type: 'index', pipPos: 0 },
  { label: 'SPX500',  value: 'SPX500',  type: 'index', pipPos: 0 },
  { label: 'GER40',   value: 'GER40',   type: 'index', pipPos: 0 },
  { label: 'UK100',   value: 'UK100',   type: 'index', pipPos: 0 },
  { label: 'BTCUSD',  value: 'BTCUSD',  type: 'crypto', pipPos: 0 },
  { label: 'ETHUSD',  value: 'ETHUSD',  type: 'crypto', pipPos: 2 },
]

const PIP_VALUE_DEFAULTS: Record<string, number> = {
  forex: 10, jpy: 9.09, gold: 10, silver: 50, index: 1, crypto: 1,
}

function calcPips(type: string, diff: number): number {
  const abs = Math.abs(diff)
  if (type === 'jpy') return abs * 100
  if (type === 'gold') return abs * 10
  if (type === 'silver') return abs * 1000
  if (type === 'index') return abs
  if (type === 'crypto') return abs
  return abs * 10000
}

function getRRColor(ratio: number): string {
  if (ratio >= 3) return '#1D9E75'
  if (ratio >= 2) return '#5DCAA5'
  if (ratio >= 1) return '#BA7517'
  return '#E24B4A'
}

function getRRLabel(ratio: number): string {
  if (ratio >= 3) return 'Excellent'
  if (ratio >= 2) return 'Good'
  if (ratio >= 1.5) return 'Acceptable'
  if (ratio >= 1) return 'Marginal'
  return 'Poor'
}

function getExpectancyColor(val: number): string {
  if (val > 0.3) return '#1D9E75'
  if (val > 0) return '#BA7517'
  return '#E24B4A'
}

interface ScenarioResult {
  winRate: number
  expectancy: number
  profitFactor: number
  pnl100: number
  verdict: string
}

function calcScenario(rr: number, winRate: number, riskAmt: number): ScenarioResult {
  const w = winRate / 100
  const l = 1 - w
  const expectancy = w * rr - l
  const profitFactor = rr > 0 && l > 0 ? (w * rr) / l : 0
  const pnl100 = expectancy * riskAmt * 100
  let verdict = ''
  if (expectancy > 0.5) verdict = 'Strong edge'
  else if (expectancy > 0.2) verdict = 'Viable edge'
  else if (expectancy > 0) verdict = 'Thin edge'
  else verdict = 'Negative edge'
  return { winRate, expectancy, profitFactor, pnl100, verdict }
}

// Seeded pseudo-random for reproducible equity curves
function seededRand(seed: number) {
  let s = seed
  return () => {
    s = (s * 16807 + 0) % 2147483647
    return (s - 1) / 2147483646
  }
}

function simulateEquityCurve(rr: number, winRate: number, riskAmt: number, trades: number, seed: number): number[] {
  const rand = seededRand(seed)
  let equity = 0
  const curve = [0]
  for (let i = 0; i < trades; i++) {
    equity += rand() < winRate / 100 ? riskAmt * rr : -riskAmt
    curve.push(parseFloat(equity.toFixed(2)))
  }
  return curve
}

// Chart.js loader — loads once, resolves when ready
let chartJsPromise: Promise<void> | null = null
function loadChartJs(): Promise<void> {
  if (chartJsPromise) return chartJsPromise
  chartJsPromise = new Promise((resolve) => {
    if (typeof window !== 'undefined' && window.Chart) { resolve(); return }
    const s = document.createElement('script')
    s.src = 'https://cdnjs.cloudflare.com/ajax/libs/Chart.js/4.4.1/chart.umd.js'
    s.onload = () => resolve()
    document.head.appendChild(s)
  })
  return chartJsPromise
}

// Hook: renders a Chart.js chart, destroys and re-renders on config change
function useChart(canvasRef: React.RefObject<HTMLCanvasElement | null>, getConfig: () => any, deps: any[]) {
  const chartRef = useRef<any>(null)
  useEffect(() => {
    loadChartJs().then(() => {
      if (!canvasRef.current) return
      if (chartRef.current) { chartRef.current.destroy(); chartRef.current = null }
      const cfg = getConfig()
      if (!cfg) return
      chartRef.current = new window.Chart(canvasRef.current, cfg)
    })
    return () => { if (chartRef.current) { chartRef.current.destroy(); chartRef.current = null } }
  }, deps)
}

export default function RRCalcPage() {
  const [balance, setBalance] = useState('10000')
  const [riskPct, setRiskPct] = useState('1')
  const [pair, setPair] = useState('EUR/USD')
  const [direction, setDirection] = useState<'Long' | 'Short'>('Long')
  const [entry, setEntry] = useState('')
  const [stop, setStop] = useState('')
  const [target, setTarget] = useState('')
  const [target2, setTarget2] = useState('')
  const [partialPct, setPartialPct] = useState('50')
  const [pipValue, setPipValue] = useState('10')
  const [activeTab, setActiveTab] = useState<'basic' | 'scenarios' | 'partial'>('basic')

  // Chart canvas refs
  const donutRef = useRef<HTMLCanvasElement>(null)
  const equityRef = useRef<HTMLCanvasElement>(null)
  const expectancyRef = useRef<HTMLCanvasElement>(null)
  const partialBarRef = useRef<HTMLCanvasElement>(null)

  const selectedPair = FOREX_PAIRS.find(p => p.value === pair) || FOREX_PAIRS[0]

  const balanceNum = parseFloat(balance) || 0
  const riskPctNum = parseFloat(riskPct) || 0
  const entryNum = parseFloat(entry) || 0
  const stopNum = parseFloat(stop) || 0
  const targetNum = parseFloat(target) || 0
  const target2Num = parseFloat(target2) || 0
  const pipValueNum = parseFloat(pipValue) || 0
  const partialPctNum = parseFloat(partialPct) || 50

  const hasValidInputs = entryNum > 0 && stopNum > 0 && targetNum > 0

  const slPips = hasValidInputs ? calcPips(selectedPair.type, Math.abs(entryNum - stopNum)) : 0
  const tpPips = hasValidInputs ? calcPips(selectedPair.type, Math.abs(targetNum - entryNum)) : 0
  const tp2Pips = target2Num > 0 ? calcPips(selectedPair.type, Math.abs(target2Num - entryNum)) : 0

  const tradeRatio = slPips > 0 ? tpPips / slPips : 0
  const rr2 = slPips > 0 && tp2Pips > 0 ? tp2Pips / slPips : 0

  const riskAmount = balanceNum * (riskPctNum / 100)
  const rewardAmount = riskAmount * tradeRatio
  const lotSize = slPips > 0 && pipValueNum > 0 ? riskAmount / (slPips * pipValueNum) : 0
  const minWinRate = tradeRatio > 0 ? (1 / (tradeRatio + 1)) * 100 : 0

  const directionWarning = useMemo(() => {
    if (!hasValidInputs) return null
    if (direction === 'Long') {
      if (stopNum >= entryNum) return 'Stop loss should be below entry for a Long trade.'
      if (targetNum <= entryNum) return 'Take profit should be above entry for a Long trade.'
    } else {
      if (stopNum <= entryNum) return 'Stop loss should be above entry for a Short trade.'
      if (targetNum >= entryNum) return 'Take profit should be below entry for a Short trade.'
    }
    return null
  }, [direction, entryNum, stopNum, targetNum, hasValidInputs])

  const maxDrawdownTrades = useMemo(() => {
    if (riskPctNum <= 0) return null
    return [10, 20, 30, 50].map(dd => ({
      dd, trades: Math.ceil(dd / riskPctNum),
      recoveryNeeded: ((100 / (100 - dd)) - 1) * 100,
    }))
  }, [riskPctNum])

  const partialAnalysis = useMemo(() => {
    if (!hasValidInputs || lotSize <= 0 || !target2Num) return null
    const partial = partialPctNum / 100
    const remainder = 1 - partial
    const partialLots = lotSize * partial
    const remainderLots = lotSize * remainder
    const partialProfit = tpPips * pipValueNum * partialLots
    const remainderProfit = tp2Pips * pipValueNum * remainderLots
    const totalProfit = partialProfit + remainderProfit
    const blendedRR = riskAmount > 0 ? totalProfit / riskAmount : 0
    return { partialLots, remainderLots, partialProfit, remainderProfit, totalProfit, blendedRR }
  }, [hasValidInputs, lotSize, tpPips, tp2Pips, pipValueNum, partialPctNum, riskAmount, target2Num])

  const scenarios: ScenarioResult[] = useMemo(() => {
    if (tradeRatio <= 0) return []
    return [30, 40, 50, 60, 70].map(wr => calcScenario(tradeRatio, wr, riskAmount))
  }, [tradeRatio, riskAmount])

  function handlePairChange(val: string) {
    const p = FOREX_PAIRS.find(x => x.value === val)
    if (p) { setPair(val); setPipValue(String(PIP_VALUE_DEFAULTS[p.type] ?? 10)) }
  }

  const rrColor = tradeRatio > 0 ? getRRColor(tradeRatio) : 'var(--color-text-secondary)'
  const rrLabel = tradeRatio > 0 ? getRRLabel(tradeRatio) : ''
  const showResults = hasValidInputs && !directionWarning

  // ── Chart 1: Donut — risk vs reward split ──
  useChart(donutRef, () => {
    if (!showResults || riskAmount <= 0 || rewardAmount <= 0) return null
    return {
      type: 'doughnut',
      data: {
        labels: ['$ at risk', '$ potential'],
        datasets: [{
          data: [parseFloat(riskAmount.toFixed(2)), parseFloat(rewardAmount.toFixed(2))],
          backgroundColor: ['#E24B4A', '#1D9E75'],
          borderWidth: 0,
          hoverOffset: 4,
        }],
      },
      options: {
        responsive: true, maintainAspectRatio: false, cutout: '68%',
        plugins: {
          legend: { display: false },
          tooltip: {
            callbacks: { label: (ctx: any) => ` $${ctx.parsed.toFixed(2)}` }
          }
        },
      },
    }
  }, [showResults, riskAmount, rewardAmount])

  // ── Chart 2: Equity curve simulation (50 trades, 3 paths) ──
  useChart(equityRef, () => {
    if (!showResults || tradeRatio <= 0) return null
    const trades = 50
    const wr50 = 50
    const labels = Array.from({ length: trades + 1 }, (_, i) => i === 0 ? 'Start' : `T${i}`)
    const curve1 = simulateEquityCurve(tradeRatio, wr50, riskAmount, trades, 42)
    const curve2 = simulateEquityCurve(tradeRatio, wr50, riskAmount, trades, 137)
    const curve3 = simulateEquityCurve(tradeRatio, wr50, riskAmount, trades, 999)
    const expectedLine = labels.map((_, i) => parseFloat(((tradeRatio * 0.5 - 0.5) * riskAmount * i).toFixed(2)))
    return {
      type: 'line',
      data: {
        labels,
        datasets: [
          {
            label: 'Path A',
            data: curve1, borderColor: '#1D9E75', backgroundColor: 'transparent',
            borderWidth: 1.5, pointRadius: 0, tension: 0.3,
          },
          {
            label: 'Path B',
            data: curve2, borderColor: '#378ADD', backgroundColor: 'transparent',
            borderWidth: 1.5, pointRadius: 0, tension: 0.3,
            borderDash: [4, 3],
          },
          {
            label: 'Path C',
            data: curve3, borderColor: '#7F77DD', backgroundColor: 'transparent',
            borderWidth: 1.5, pointRadius: 0, tension: 0.3,
            borderDash: [2, 4],
          },
          {
            label: 'Expected',
            data: expectedLine, borderColor: '#BA7517', backgroundColor: 'transparent',
            borderWidth: 1, pointRadius: 0, tension: 0,
            borderDash: [6, 3],
          },
        ],
      },
      options: {
        responsive: true, maintainAspectRatio: false,
        plugins: {
          legend: { display: false },
          tooltip: {
            callbacks: { label: (ctx: any) => ` ${ctx.dataset.label}: $${ctx.parsed.y.toFixed(2)}` }
          }
        },
        scales: {
          x: {
            ticks: { font: { size: 10 }, color: '#888', maxTicksLimit: 10, autoSkip: true },
            grid: { color: 'rgba(128,128,128,0.1)' },
          },
          y: {
            ticks: {
              font: { size: 10 }, color: '#888',
              callback: (v: number) => `$${v}`
            },
            grid: { color: 'rgba(128,128,128,0.1)' },
          },
        },
      },
    }
  }, [showResults, tradeRatio, riskAmount])

  // ── Chart 3: Expectancy line across win rates 20–80% ──
  useChart(expectancyRef, () => {
    if (!showResults || tradeRatio <= 0) return null
    const wrs = [20, 25, 30, 35, 40, 45, 50, 55, 60, 65, 70, 75, 80]
    const expectancies = wrs.map(wr => parseFloat((wr / 100 * tradeRatio - (1 - wr / 100)).toFixed(4)))
    const breakEvenIdx = wrs.findIndex((_, i) => expectancies[i] >= 0)
    return {
      type: 'line',
      data: {
        labels: wrs.map(w => `${w}%`),
        datasets: [
          {
            label: 'Expectancy (R)',
            data: expectancies,
            borderColor: '#7F77DD',
            backgroundColor: expectancies.map(e => e >= 0 ? 'rgba(29,158,117,0.08)' : 'rgba(226,75,74,0.08)'),
            borderWidth: 2,
            pointRadius: 4,
            pointBackgroundColor: expectancies.map(e => e >= 0 ? '#1D9E75' : '#E24B4A'),
            tension: 0.3,
            fill: true,
          },
        ],
      },
      options: {
        responsive: true, maintainAspectRatio: false,
        plugins: {
          legend: { display: false },
          tooltip: {
            callbacks: {
              label: (ctx: any) => {
                const v = ctx.parsed.y
                return ` Expectancy: ${v > 0 ? '+' : ''}${v.toFixed(3)}R`
              }
            }
          },
          annotation: breakEvenIdx >= 0 ? {} : {},
        },
        scales: {
          x: {
            ticks: { font: { size: 10 }, color: '#888' },
            grid: { color: 'rgba(128,128,128,0.1)' },
          },
          y: {
            ticks: {
              font: { size: 10 }, color: '#888',
              callback: (v: number) => `${v > 0 ? '+' : ''}${v.toFixed(2)}R`
            },
            grid: { color: 'rgba(128,128,128,0.1)' },
          },
        },
      },
    }
  }, [showResults, tradeRatio])

  // ── Chart 4: Partial close — stacked bar TP1 vs TP2 profit ──
  useChart(partialBarRef, () => {
    if (!partialAnalysis || !showResults) return null
    const splits = [10, 20, 30, 40, 50, 60, 70, 80, 90]
    const tp1Profits: number[] = []
    const tp2Profits: number[] = []
    splits.forEach(pct => {
      const partial = pct / 100
      const pl1 = parseFloat((tpPips * pipValueNum * lotSize * partial).toFixed(2))
      const pl2 = parseFloat((tp2Pips * pipValueNum * lotSize * (1 - partial)).toFixed(2))
      tp1Profits.push(pl1)
      tp2Profits.push(pl2)
    })
    return {
      type: 'bar',
      data: {
        labels: splits.map(s => `${s}%`),
        datasets: [
          {
            label: 'TP1 profit',
            data: tp1Profits, backgroundColor: '#5DCAA5', borderRadius: 3, stack: 'stack',
          },
          {
            label: 'TP2 profit',
            data: tp2Profits, backgroundColor: '#7F77DD', borderRadius: 3, stack: 'stack',
          },
        ],
      },
      options: {
        responsive: true, maintainAspectRatio: false,
        plugins: {
          legend: { display: false },
          tooltip: {
            callbacks: {
              label: (ctx: any) => ` ${ctx.dataset.label}: $${ctx.parsed.y.toFixed(2)}`
            }
          }
        },
        scales: {
          x: {
            stacked: true,
            ticks: { font: { size: 10 }, color: '#888' },
            grid: { display: false },
            title: { display: true, text: 'Close % at TP1', font: { size: 10 }, color: '#888' },
          },
          y: {
            stacked: true,
            ticks: { font: { size: 10 }, color: '#888', callback: (v: number) => `$${v}` },
            grid: { color: 'rgba(128,128,128,0.1)' },
          },
        },
      },
    }
  }, [showResults, partialAnalysis, tpPips, tp2Pips, pipValueNum, lotSize])

  return (
    <div className="min-h-screen bg-background text-foreground p-4 md:p-6">
      <div className="max-w-5xl mx-auto space-y-4">

        {/* ── Header / Inputs ── */}
        <div className="bg-card border border-border rounded-2xl p-5">
          <div className="flex flex-col gap-1 mb-5">
            <h1 className="text-xl font-semibold">Risk:Reward calculator</h1>
            <p className="text-sm text-muted-foreground">
              Professional-grade position sizing and trade analysis for forex, metals, indices, and crypto.
            </p>
          </div>

          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            <div>
              <label className="text-xs uppercase tracking-wide text-muted-foreground mb-1.5 block font-medium">Account balance ($)</label>
              <input type="number" value={balance} onChange={e => setBalance(e.target.value)}
                className="w-full bg-input border border-border rounded-xl px-3 py-2.5 text-sm focus:border-primary focus:outline-none" />
            </div>
            <div>
              <label className="text-xs uppercase tracking-wide text-muted-foreground mb-1.5 block font-medium">Risk % per trade</label>
              <input type="number" value={riskPct} onChange={e => setRiskPct(e.target.value)}
                step="0.1" min="0.1" max="10"
                className="w-full bg-input border border-border rounded-xl px-3 py-2.5 text-sm focus:border-primary focus:outline-none" />
            </div>
            <div>
              <label className="text-xs uppercase tracking-wide text-muted-foreground mb-1.5 block font-medium">Instrument</label>
              <select value={pair} onChange={e => handlePairChange(e.target.value)}
                className="w-full bg-input border border-border rounded-xl px-3 py-2.5 text-sm focus:border-primary focus:outline-none">
                <optgroup label="Forex Majors">
                  {FOREX_PAIRS.filter(p => p.type === 'forex').map(p => <option key={p.value} value={p.value}>{p.label}</option>)}
                </optgroup>
                <optgroup label="JPY Pairs">
                  {FOREX_PAIRS.filter(p => p.type === 'jpy').map(p => <option key={p.value} value={p.value}>{p.label}</option>)}
                </optgroup>
                <optgroup label="Metals">
                  {FOREX_PAIRS.filter(p => p.type === 'gold' || p.type === 'silver').map(p => <option key={p.value} value={p.value}>{p.label}</option>)}
                </optgroup>
                <optgroup label="Indices">
                  {FOREX_PAIRS.filter(p => p.type === 'index').map(p => <option key={p.value} value={p.value}>{p.label}</option>)}
                </optgroup>
                <optgroup label="Crypto">
                  {FOREX_PAIRS.filter(p => p.type === 'crypto').map(p => <option key={p.value} value={p.value}>{p.label}</option>)}
                </optgroup>
              </select>
            </div>
            <div>
              <label className="text-xs uppercase tracking-wide text-muted-foreground mb-1.5 block font-medium">Direction</label>
              <div className="flex rounded-xl overflow-hidden border border-border h-[42px]">
                {(['Long', 'Short'] as const).map(d => (
                  <button key={d} onClick={() => setDirection(d)}
                    className="flex-1 text-sm font-medium transition-colors"
                    style={{
                      background: direction === d ? (d === 'Long' ? '#1D9E75' : '#E24B4A') : 'transparent',
                      color: direction === d ? '#fff' : 'var(--color-text-secondary)',
                    }}>
                    {d === 'Long' ? '↑ Long' : '↓ Short'}
                  </button>
                ))}
              </div>
            </div>
            <div>
              <label className="text-xs uppercase tracking-wide text-muted-foreground mb-1.5 block font-medium">Entry price</label>
              <input type="number" step="0.00001" value={entry} onChange={e => setEntry(e.target.value)}
                placeholder={selectedPair.type === 'jpy' ? '149.500' : selectedPair.type === 'gold' ? '2345.00' : '1.08450'}
                className="w-full bg-input border border-border rounded-xl px-3 py-2.5 text-sm focus:border-primary focus:outline-none" />
            </div>
            <div>
              <label className="text-xs uppercase tracking-wide text-muted-foreground mb-1.5 block font-medium">Stop loss</label>
              <input type="number" step="0.00001" value={stop} onChange={e => setStop(e.target.value)}
                placeholder={selectedPair.type === 'jpy' ? '148.800' : selectedPair.type === 'gold' ? '2320.00' : '1.08100'}
                className="w-full bg-input border border-border rounded-xl px-3 py-2.5 text-sm focus:border-primary focus:outline-none" />
            </div>
            <div>
              <label className="text-xs uppercase tracking-wide text-muted-foreground mb-1.5 block font-medium">Take profit (TP1)</label>
              <input type="number" step="0.00001" value={target} onChange={e => setTarget(e.target.value)}
                placeholder={selectedPair.type === 'jpy' ? '151.200' : selectedPair.type === 'gold' ? '2415.00' : '1.09200'}
                className="w-full bg-input border border-border rounded-xl px-3 py-2.5 text-sm focus:border-primary focus:outline-none" />
            </div>
            <div>
              <label className="text-xs uppercase tracking-wide text-muted-foreground mb-1.5 block font-medium">Pip value / std lot ($)</label>
              <input type="number" step="0.01" value={pipValue} onChange={e => setPipValue(e.target.value)}
                className="w-full bg-input border border-border rounded-xl px-3 py-2.5 text-sm focus:border-primary focus:outline-none" />
            </div>
          </div>

          {directionWarning && (
            <div className="mt-3 flex items-center gap-2 text-xs px-3 py-2 rounded-lg"
              style={{ background: '#FAEEDA', color: '#633806' }}>
              <span>⚠</span><span>{directionWarning}</span>
            </div>
          )}
          {balanceNum > 0 && riskPctNum > 0 && (
            <div className="mt-3 flex flex-wrap gap-2 text-xs text-muted-foreground">
              <span>Capital at risk: <strong className="text-foreground">${riskAmount.toFixed(2)}</strong></span>
              {riskPctNum > 2 && (
                <span style={{ color: '#E24B4A' }}>⚠ Risk above 2% per trade is considered aggressive for professional accounts.</span>
              )}
            </div>
          )}
        </div>

        {/* ── Results ── */}
        {showResults && (
          <>
            {/* Primary RR display + donut chart side by side */}
            <div className="bg-card border border-border rounded-2xl p-5">
              <div className="grid gap-5 lg:grid-cols-[1fr_200px]">
                <div>
                  <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-5">
                    <div className="flex items-baseline gap-3">
                      <span className="text-5xl font-bold tabular-nums" style={{ color: rrColor }}>
                        {tradeRatio.toFixed(2)}
                      </span>
                      <div>
                        <div className="text-sm text-muted-foreground">Risk : Reward</div>
                        <div className="text-xs font-medium mt-0.5" style={{ color: rrColor }}>{rrLabel}</div>
                      </div>
                    </div>
                    <div className="flex gap-2 flex-wrap">
                      <div className="px-3 py-1.5 rounded-lg text-xs font-medium" style={{ background: '#FCEBEB', color: '#791F1F' }}>
                        Min win rate: {minWinRate.toFixed(1)}%
                      </div>
                      <div className="px-3 py-1.5 rounded-lg text-xs font-medium" style={{ background: '#E6F1FB', color: '#0C447C' }}>
                        Lot size: {lotSize.toFixed(2)} lots
                      </div>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2">
                    {[
                      { label: '$ at risk', value: `$${riskAmount.toFixed(2)}`, color: '#E24B4A' },
                      { label: '$ potential', value: `$${rewardAmount.toFixed(2)}`, color: '#1D9E75' },
                      { label: 'Lot size', value: lotSize.toFixed(2), color: '#378ADD' },
                      { label: 'SL pips', value: slPips.toFixed(1), color: 'var(--color-text-primary)' },
                      { label: 'TP pips', value: tpPips.toFixed(1), color: 'var(--color-text-primary)' },
                      { label: 'Min win rate', value: `${minWinRate.toFixed(1)}%`, color: '#BA7517' },
                    ].map(item => (
                      <div key={item.label} className="bg-muted/40 rounded-xl p-3 text-center">
                        <div className="text-xs text-muted-foreground mb-1">{item.label}</div>
                        <div className="text-base font-semibold tabular-nums" style={{ color: item.color }}>{item.value}</div>
                      </div>
                    ))}
                  </div>

                  {/* Price ladder */}
                  <div className="mt-5">
                    <div className="text-xs font-medium text-muted-foreground uppercase tracking-wide mb-2">Price ladder</div>
                    {(() => {
                      const levels = [
                        { label: 'SL', price: stopNum, color: '#E24B4A', bg: '#FCEBEB' },
                        { label: 'Entry', price: entryNum, color: '#378ADD', bg: '#E6F1FB' },
                        { label: 'TP1', price: targetNum, color: '#1D9E75', bg: '#E1F5EE' },
                      ].sort((a, b) => direction === 'Long' ? b.price - a.price : a.price - b.price)
                      const prices = levels.map(l => l.price)
                      const min = Math.min(...prices), max = Math.max(...prices), range = max - min || 1
                      return (
                        <div className="space-y-1">
                          {levels.map(lvl => {
                            const pct = ((lvl.price - min) / range) * 80 + 10
                            return (
                              <div key={lvl.label} className="flex items-center gap-2">
                                <div className="w-12 text-right">
                                  <span className="text-xs font-medium px-1.5 py-0.5 rounded" style={{ background: lvl.bg, color: lvl.color }}>{lvl.label}</span>
                                </div>
                                <div className="flex-1 relative h-6 flex items-center">
                                  <div className="absolute left-0 right-0 h-px bg-border" />
                                  <div className="absolute h-3 w-3 rounded-full border-2"
                                    style={{ left: `${pct}%`, background: lvl.bg, borderColor: lvl.color, transform: 'translateX(-50%)' }} />
                                </div>
                                <div className="w-24 text-xs tabular-nums text-muted-foreground">
                                  {lvl.price.toFixed(selectedPair.pipPos + 1)}
                                </div>
                              </div>
                            )
                          })}
                        </div>
                      )
                    })()}
                  </div>
                </div>

                {/* Donut chart */}
                <div className="flex flex-col items-center justify-center gap-3">
                  <div className="text-xs font-medium text-muted-foreground uppercase tracking-wide">Risk vs reward</div>
                  <div style={{ position: 'relative', width: '160px', height: '160px' }}>
                    <canvas ref={donutRef} role="img"
                      aria-label={`Donut chart showing $${riskAmount.toFixed(2)} at risk and $${rewardAmount.toFixed(2)} potential reward`} />
                    <div style={{
                      position: 'absolute', top: '50%', left: '50%',
                      transform: 'translate(-50%,-50%)', textAlign: 'center', pointerEvents: 'none'
                    }}>
                      <div className="text-lg font-bold" style={{ color: rrColor }}>{tradeRatio.toFixed(2)}R</div>
                      <div className="text-xs text-muted-foreground">ratio</div>
                    </div>
                  </div>
                  <div className="flex flex-col gap-1 text-xs">
                    <div className="flex items-center gap-1.5">
                      <div className="w-2.5 h-2.5 rounded-sm" style={{ background: '#E24B4A' }} />
                      <span className="text-muted-foreground">Risk <strong className="text-foreground">${riskAmount.toFixed(2)}</strong></span>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <div className="w-2.5 h-2.5 rounded-sm" style={{ background: '#1D9E75' }} />
                      <span className="text-muted-foreground">Reward <strong className="text-foreground">${rewardAmount.toFixed(2)}</strong></span>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* ── Tabs ── */}
            <div className="bg-card border border-border rounded-2xl overflow-hidden">
              <div className="flex border-b border-border">
                {([
                  { key: 'basic', label: 'Expectancy analysis' },
                  { key: 'scenarios', label: 'Win rate scenarios' },
                  { key: 'partial', label: 'Partial close (TP2)' },
                ] as const).map(tab => (
                  <button key={tab.key} onClick={() => setActiveTab(tab.key)}
                    className="flex-1 px-3 py-3 text-xs font-medium transition-colors"
                    style={{
                      borderBottom: activeTab === tab.key ? '2px solid #7F77DD' : '2px solid transparent',
                      color: activeTab === tab.key ? '#7F77DD' : 'var(--color-text-secondary)',
                    }}>
                    {tab.label}
                  </button>
                ))}
              </div>

              <div className="p-5">

                {/* ── Expectancy analysis ── */}
                {activeTab === 'basic' && (
                  <div className="space-y-4">
                    <p className="text-xs text-muted-foreground">
                      Expectancy measures how much you earn per dollar risked on average. Even a 40% win rate can be
                      highly profitable with a good R:R. The formula: <code className="bg-muted px-1 rounded text-xs">(Win% × R:R) − Loss%</code>
                    </p>

                    {[
                      { label: 'Conservative (40% WR)', wr: 40 },
                      { label: 'Moderate (50% WR)', wr: 50 },
                      { label: 'Strong (60% WR)', wr: 60 },
                    ].map(({ label, wr }) => {
                      const s = calcScenario(tradeRatio, wr, riskAmount)
                      const expColor = getExpectancyColor(s.expectancy)
                      return (
                        <div key={wr} className="border border-border rounded-xl p-4">
                          <div className="flex items-start justify-between mb-3">
                            <div>
                              <div className="text-sm font-medium">{label}</div>
                              <div className="text-xs text-muted-foreground mt-0.5">{s.verdict}</div>
                            </div>
                            <div className="text-right">
                              <div className="text-xl font-bold tabular-nums" style={{ color: expColor }}>
                                {s.expectancy > 0 ? '+' : ''}{s.expectancy.toFixed(3)}R
                              </div>
                              <div className="text-xs text-muted-foreground">per trade</div>
                            </div>
                          </div>
                          <div className="grid grid-cols-3 gap-2 text-center">
                            <div>
                              <div className="text-xs text-muted-foreground">Profit factor</div>
                              <div className="text-sm font-semibold tabular-nums" style={{ color: s.profitFactor > 1.5 ? '#1D9E75' : s.profitFactor > 1 ? '#BA7517' : '#E24B4A' }}>
                                {s.profitFactor.toFixed(2)}
                              </div>
                            </div>
                            <div>
                              <div className="text-xs text-muted-foreground">P&L / 100 trades</div>
                              <div className="text-sm font-semibold tabular-nums" style={{ color: s.pnl100 >= 0 ? '#1D9E75' : '#E24B4A' }}>
                                {s.pnl100 >= 0 ? '+' : ''}${s.pnl100.toFixed(0)}
                              </div>
                            </div>
                            <div>
                              <div className="text-xs text-muted-foreground">Edge bar</div>
                              <div className="mt-1 h-2 bg-muted rounded-full overflow-hidden">
                                <div className="h-full rounded-full transition-all"
                                  style={{ width: `${Math.min(100, Math.max(0, (s.expectancy / 1) * 100))}%`, background: expColor }} />
                              </div>
                            </div>
                          </div>
                        </div>
                      )
                    })}

                    {/* Equity curve chart */}
                    <div className="border border-border rounded-xl p-4">
                      <div className="flex items-center justify-between mb-3">
                        <div>
                          <div className="text-sm font-medium">Equity simulation — 50 trades at 50% win rate</div>
                          <div className="text-xs text-muted-foreground mt-0.5">Three random paths vs. expected growth line</div>
                        </div>
                        <div className="flex gap-3 text-xs">
                          {[
                            { label: 'Path A', color: '#1D9E75', dash: false },
                            { label: 'Path B', color: '#378ADD', dash: true },
                            { label: 'Path C', color: '#7F77DD', dash: true },
                            { label: 'Expected', color: '#BA7517', dash: true },
                          ].map(l => (
                            <div key={l.label} className="flex items-center gap-1">
                              <div className="w-6 h-px" style={{ background: l.color, borderTop: l.dash ? '1px dashed' : 'none', borderColor: l.color }} />
                              <span className="text-muted-foreground">{l.label}</span>
                            </div>
                          ))}
                        </div>
                      </div>
                      <div style={{ position: 'relative', width: '100%', height: '220px' }}>
                        <canvas ref={equityRef} role="img"
                          aria-label="Line chart showing three simulated equity curves and expected growth over 50 trades" />
                      </div>
                    </div>

                    {/* Drawdown table */}
                    {maxDrawdownTrades && (
                      <div>
                        <div className="text-xs font-medium text-muted-foreground uppercase tracking-wide mb-2">Drawdown recovery reference</div>
                        <div className="overflow-x-auto">
                          <table className="w-full text-xs">
                            <thead>
                              <tr className="border-b border-border">
                                <th className="text-left py-2 font-medium text-muted-foreground">Drawdown</th>
                                <th className="text-center py-2 font-medium text-muted-foreground">Consecutive losers</th>
                                <th className="text-center py-2 font-medium text-muted-foreground">Recovery needed</th>
                                <th className="text-center py-2 font-medium text-muted-foreground">Severity</th>
                              </tr>
                            </thead>
                            <tbody>
                              {maxDrawdownTrades.map(({ dd, trades, recoveryNeeded }) => (
                                <tr key={dd} className="border-b border-border last:border-0">
                                  <td className="py-2 font-semibold" style={{ color: dd >= 30 ? '#E24B4A' : dd >= 20 ? '#BA7517' : 'var(--color-text-primary)' }}>{dd}%</td>
                                  <td className="py-2 text-center tabular-nums">{trades}</td>
                                  <td className="py-2 text-center tabular-nums" style={{ color: '#E24B4A' }}>+{recoveryNeeded.toFixed(1)}%</td>
                                  <td className="py-2 text-center">
                                    <span className="px-2 py-0.5 rounded text-xs"
                                      style={{
                                        background: dd >= 30 ? '#FCEBEB' : dd >= 20 ? '#FAEEDA' : '#E1F5EE',
                                        color: dd >= 30 ? '#791F1F' : dd >= 20 ? '#633806' : '#085041',
                                      }}>
                                      {dd >= 30 ? 'Critical' : dd >= 20 ? 'Severe' : dd >= 10 ? 'Moderate' : 'Mild'}
                                    </span>
                                  </td>
                                </tr>
                              ))}
                            </tbody>
                          </table>
                        </div>
                      </div>
                    )}
                  </div>
                )}

                {/* ── Win rate scenarios ── */}
                {activeTab === 'scenarios' && (
                  <div className="space-y-4">
                    <p className="text-xs text-muted-foreground">
                      How this R:R performs across different win rates. The chart shows where your edge flips positive.
                    </p>

                    {/* Expectancy line chart */}
                    <div className="border border-border rounded-xl p-4">
                      <div className="flex items-center justify-between mb-3">
                        <div>
                          <div className="text-sm font-medium">Expectancy across win rates</div>
                          <div className="text-xs text-muted-foreground mt-0.5">
                            Breakeven at ~{minWinRate.toFixed(1)}% win rate — green dots are profitable, red are losing
                          </div>
                        </div>
                        <div className="flex gap-2 text-xs">
                          <div className="flex items-center gap-1">
                            <div className="w-2.5 h-2.5 rounded-full" style={{ background: '#1D9E75' }} />
                            <span className="text-muted-foreground">Positive</span>
                          </div>
                          <div className="flex items-center gap-1">
                            <div className="w-2.5 h-2.5 rounded-full" style={{ background: '#E24B4A' }} />
                            <span className="text-muted-foreground">Negative</span>
                          </div>
                        </div>
                      </div>
                      <div style={{ position: 'relative', width: '100%', height: '220px' }}>
                        <canvas ref={expectancyRef} role="img"
                          aria-label="Line chart showing expectancy in R from win rates 20% to 80%" />
                      </div>
                    </div>

                    {/* Scenarios table */}
                    <div className="overflow-x-auto">
                      <table className="w-full text-xs">
                        <thead>
                          <tr className="border-b border-border">
                            <th className="text-left py-2.5 font-medium text-muted-foreground">Win rate</th>
                            <th className="text-center py-2.5 font-medium text-muted-foreground">Expectancy</th>
                            <th className="text-center py-2.5 font-medium text-muted-foreground">Profit factor</th>
                            <th className="text-center py-2.5 font-medium text-muted-foreground">P&L / 100 trades</th>
                            <th className="text-center py-2.5 font-medium text-muted-foreground">Verdict</th>
                          </tr>
                        </thead>
                        <tbody>
                          {scenarios.map(s => {
                            const isMin = Math.abs(s.winRate - minWinRate) < 5
                            return (
                              <tr key={s.winRate} className="border-b border-border last:border-0"
                                style={{ background: isMin ? '#FAEEDA20' : undefined }}>
                                <td className="py-2.5 font-semibold">
                                  {s.winRate}%
                                  {isMin && <span className="ml-1 text-xs px-1 py-0.5 rounded" style={{ background: '#FAEEDA', color: '#633806' }}>≈ breakeven</span>}
                                </td>
                                <td className="py-2.5 text-center tabular-nums font-medium" style={{ color: getExpectancyColor(s.expectancy) }}>
                                  {s.expectancy > 0 ? '+' : ''}{s.expectancy.toFixed(3)}R
                                </td>
                                <td className="py-2.5 text-center tabular-nums" style={{ color: s.profitFactor > 1 ? '#1D9E75' : '#E24B4A' }}>
                                  {s.profitFactor.toFixed(2)}
                                </td>
                                <td className="py-2.5 text-center tabular-nums font-medium" style={{ color: s.pnl100 >= 0 ? '#1D9E75' : '#E24B4A' }}>
                                  {s.pnl100 >= 0 ? '+' : ''}${s.pnl100.toFixed(0)}
                                </td>
                                <td className="py-2.5 text-center">
                                  <span className="px-2 py-0.5 rounded" style={{
                                    background: s.expectancy > 0.3 ? '#E1F5EE' : s.expectancy > 0 ? '#FAEEDA' : '#FCEBEB',
                                    color: s.expectancy > 0.3 ? '#085041' : s.expectancy > 0 ? '#633806' : '#791F1F',
                                  }}>
                                    {s.verdict}
                                  </span>
                                </td>
                              </tr>
                            )
                          })}
                        </tbody>
                      </table>
                    </div>
                  </div>
                )}

                {/* ── Partial close ── */}
                {activeTab === 'partial' && (
                  <div className="space-y-4">
                    <p className="text-xs text-muted-foreground">
                      Model a partial close strategy: close a portion at TP1 and let the remainder run to TP2.
                    </p>

                    <div className="grid gap-3 sm:grid-cols-2">
                      <div>
                        <label className="text-xs font-medium text-muted-foreground uppercase tracking-wide mb-1.5 block">Take profit 2 (TP2)</label>
                        <input type="number" step="0.00001" value={target2} onChange={e => setTarget2(e.target.value)}
                          placeholder="Extended target"
                          className="w-full bg-input border border-border rounded-xl px-3 py-2.5 text-sm focus:border-primary focus:outline-none" />
                      </div>
                      <div>
                        <label className="text-xs font-medium text-muted-foreground uppercase tracking-wide mb-1.5 block">
                          Close at TP1: {partialPctNum}%
                        </label>
                        <input type="range" min="10" max="90" step="10" value={partialPct}
                          onChange={e => setPartialPct(e.target.value)} className="w-full mt-2" />
                        <div className="flex justify-between text-xs text-muted-foreground mt-1">
                          <span>10%</span><span>50%</span><span>90%</span>
                        </div>
                      </div>
                    </div>

                    {target2Num > 0 && partialAnalysis ? (
                      <div className="space-y-3">
                        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                          {[
                            { label: `Lots at TP1 (${partialPctNum}%)`, value: partialAnalysis.partialLots.toFixed(2), color: '#378ADD' },
                            { label: `Lots at TP2 (${100 - partialPctNum}%)`, value: partialAnalysis.remainderLots.toFixed(2), color: '#7F77DD' },
                            { label: 'Profit at TP1', value: `$${partialAnalysis.partialProfit.toFixed(2)}`, color: '#1D9E75' },
                            { label: 'Profit at TP2', value: `$${partialAnalysis.remainderProfit.toFixed(2)}`, color: '#1D9E75' },
                          ].map(item => (
                            <div key={item.label} className="bg-muted/40 rounded-xl p-3 text-center">
                              <div className="text-xs text-muted-foreground mb-1">{item.label}</div>
                              <div className="text-sm font-semibold tabular-nums" style={{ color: item.color }}>{item.value}</div>
                            </div>
                          ))}
                        </div>

                        {/* Stacked bar chart */}
                        <div className="border border-border rounded-xl p-4">
                          <div className="flex items-center justify-between mb-3">
                            <div>
                              <div className="text-sm font-medium">Profit split at every close ratio</div>
                              <div className="text-xs text-muted-foreground mt-0.5">Total profit stacked by TP1 and TP2 portion</div>
                            </div>
                            <div className="flex gap-3 text-xs">
                              <div className="flex items-center gap-1.5">
                                <div className="w-2.5 h-2.5 rounded-sm" style={{ background: '#5DCAA5' }} />
                                <span className="text-muted-foreground">TP1</span>
                              </div>
                              <div className="flex items-center gap-1.5">
                                <div className="w-2.5 h-2.5 rounded-sm" style={{ background: '#7F77DD' }} />
                                <span className="text-muted-foreground">TP2</span>
                              </div>
                            </div>
                          </div>
                          <div style={{ position: 'relative', width: '100%', height: '200px' }}>
                            <canvas ref={partialBarRef} role="img"
                              aria-label="Stacked bar chart showing TP1 vs TP2 profit split across different close percentages" />
                          </div>
                        </div>

                        <div className="border border-border rounded-xl p-4">
                          <div className="flex items-center justify-between">
                            <div>
                              <div className="text-sm font-medium">Blended outcome</div>
                              <div className="text-xs text-muted-foreground mt-0.5">Combined P&L if both targets hit</div>
                            </div>
                            <div className="text-right">
                              <div className="text-2xl font-bold tabular-nums" style={{ color: '#1D9E75' }}>
                                ${partialAnalysis.totalProfit.toFixed(2)}
                              </div>
                              <div className="text-xs text-muted-foreground">
                                Blended R:R: <span className="font-semibold" style={{ color: getRRColor(partialAnalysis.blendedRR) }}>
                                  {partialAnalysis.blendedRR.toFixed(2)}R
                                </span>
                              </div>
                            </div>
                          </div>
                          <div className="mt-3 flex gap-2 text-xs">
                            {[
                              { label: 'TP1 R:R', val: tradeRatio },
                              { label: 'TP2 R:R', val: rr2 },
                              { label: 'Blended', val: partialAnalysis.blendedRR },
                            ].map((item, i, arr) => (
                              <>
                                <div key={item.label} className="flex-1 bg-muted/40 rounded-lg p-2 text-center">
                                  <div className="text-muted-foreground">{item.label}</div>
                                  <div className="font-semibold tabular-nums" style={{ color: getRRColor(item.val) }}>{item.val.toFixed(2)}R</div>
                                </div>
                                {i < arr.length - 1 && <div key={`arrow-${i}`} className="flex items-center text-muted-foreground">→</div>}
                              </>
                            ))}
                          </div>
                        </div>
                      </div>
                    ) : (
                      <div className="text-center py-6 text-sm text-muted-foreground">
                        Enter a TP2 level above to run partial close analysis.
                      </div>
                    )}
                  </div>
                )}
              </div>
            </div>
          </>
        )}

        {/* Empty state */}
        {!hasValidInputs && (
          <div className="bg-card border border-border rounded-2xl p-8 text-center">
            <div className="text-muted-foreground text-sm">Enter entry, stop loss, and take profit to see full analysis.</div>
            <div className="mt-2 text-xs text-muted-foreground">Pip values and lot sizes are pre-filled per instrument — adjust as needed for your broker.</div>
          </div>
        )}

      </div>
    </div>
  )
}