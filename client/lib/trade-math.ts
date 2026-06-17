import type { Trade, TradeBehaviour } from './types'

export function calcPips(pair: string, diff: number): number {
  const isJpy = pair.includes('JPY')
  const isGold = pair.includes('XAU')
  if (isGold) return Math.abs(diff) * 10
  return Math.abs(diff) * (isJpy ? 100 : 10000)
}

export function calcPnL(t: Pick<Trade, 'pair' | 'direction' | 'entry' | 'exit' | 'pipValue' | 'lots' | 'fees'>): number {
  const dir = t.direction === 'Long' ? 1 : -1
  const diff = dir * (Number(t.exit) - Number(t.entry))
  const pips = calcPips(t.pair, diff) * Math.sign(diff || 1)
  return pips * (Number(t.pipValue) || 10) * (Number(t.lots) || 0.01) - (Number(t.fees) || 0)
}

export function fmtP(n: number): string {
  return `${n >= 0 ? '+' : ''}${n.toFixed(2)}`
}

export function rTxt(r: number): string {
  return `${r >= 0 ? '+' : ''}${r.toFixed(2)}R`
}

export function mean(arr: number[]): number {
  return arr.length ? arr.reduce((a, b) => a + b, 0) / arr.length : 0
}

export function median(arr: number[]): number {
  if (!arr.length) return 0
  const sorted = [...arr].sort((a, b) => a - b)
  const mid = Math.floor(sorted.length / 2)
  return sorted.length % 2 ? sorted[mid] : (sorted[mid - 1] + sorted[mid]) / 2
}

export function pct1(n: number): string {
  return `${n.toFixed(1)}%`
}

export function computeProcessScore(args: {
  mustAdherence: number | null
  followedPlan: string
  plannedRR: number
  behaviour: TradeBehaviour
}): number {
  const { mustAdherence, followedPlan, plannedRR, behaviour } = args
  let score = 0
  score += (mustAdherence == null ? 1 : mustAdherence) * 35
  score += followedPlan === 'Yes' ? 25 : followedPlan === 'Partial' ? 12.5 : 0
  if (plannedRR >= 2) score += 20
  else if (plannedRR >= 1.5) score += 15
  else if (plannedRR >= 1) score += 10
  else if (plannedRR > 0) score += plannedRR * 10
  else score += 13
  let behave = 20
  if (behaviour.movedSL) behave -= 6
  if (behaviour.addedToLoser) behave -= 6
  if (behaviour.cutTPShort) behave -= 4
  if (behaviour.closedEarly) behave -= 4
  if (behaviour.watchedTicks) behave -= 2
  score += Math.max(0, behave)
  return Math.round(Math.min(100, score))
}

export function scoreToGrade(score: number): string {
  if (score >= 90) return 'A+'
  if (score >= 80) return 'A'
  if (score >= 70) return 'B'
  if (score >= 55) return 'C'
  return 'D'
}

export function countViolations(t: Trade): number {
  let count = 0
  const b = t.behaviour || {}
  if (b.movedSL) count++
  if (b.cutTPShort) count++
  if (b.closedEarly) count++
  if (b.addedToLoser) count++
  if (t.mistake && t.mistake !== '' && t.mistake !== 'None') count++
  return count
}

export function gradeToScoreLabel(rank: number): string {
  if (rank >= 4.5) return 'A+'
  if (rank >= 3.5) return 'A'
  if (rank >= 2.5) return 'B'
  if (rank >= 1.5) return 'C'
  return 'D'
}

export function enrichTrade(t: Trade, mustAdherence: number | null): Trade {
  const enriched = { ...t }
  enriched.pnl = calcPnL(enriched)
  if (enriched.sl) {
    const slP = calcPips(enriched.pair, Math.abs(enriched.entry - enriched.sl))
    enriched.riskAmount = parseFloat((slP * enriched.pipValue * enriched.lots).toFixed(2))
  } else {
    enriched.riskAmount = null
  }
  if (enriched.sl && enriched.tp) {
    const slPips = calcPips(enriched.pair, Math.abs(enriched.entry - enriched.sl))
    const tpPips = calcPips(enriched.pair, Math.abs(enriched.entry - enriched.tp))
    enriched.plannedRR = slPips > 0 ? parseFloat((tpPips / slPips).toFixed(2)) : null
  } else {
    enriched.plannedRR = null
  }
  if (enriched.sl) {
    const slP = calcPips(enriched.pair, Math.abs(enriched.entry - enriched.sl))
    const pv = enriched.pipValue * enriched.lots
    enriched.r = parseFloat((enriched.pnl / (slP * pv)).toFixed(2))
  }
  if (enriched.mfe && enriched.sl) {
    const maxMove = calcPips(enriched.pair, Math.abs(enriched.mfe - enriched.entry))
    const actualMove = calcPips(enriched.pair, Math.abs(enriched.exit - enriched.entry))
    enriched.exitEff = maxMove > 0 ? Math.round((actualMove / maxMove) * 100) : null
  }
  enriched.processScore = computeProcessScore({
    mustAdherence,
    followedPlan: enriched.followedPlan,
    plannedRR: enriched.plannedRR || 0,
    behaviour: enriched.behaviour || {},
  })
  enriched.processGrade = scoreToGrade(enriched.processScore)
  return enriched
}

export type FxStats = ReturnType<typeof fxStats>

export function fxStats(list: Trade[]) {
  const n = list.length
  const withR = list.filter((t) => t.r != null)
  const rArr = withR.map((t) => t.r as number)
  const winsR = rArr.filter((r) => r > 0)
  const lossesR = rArr.filter((r) => r < 0)
  const decided = rArr.filter((r) => r !== 0).length
  const winRate = decided ? (winsR.length / decided) * 100 : 0
  const avgWinR = mean(winsR)
  const avgLossR = lossesR.length ? Math.abs(mean(lossesR)) : 0
  const expectancyR = mean(rArr)
  const winsD = list.filter((t) => t.pnl > 0)
  const lossesD = list.filter((t) => t.pnl < 0)
  const grossWin = winsD.reduce((s, t) => s + t.pnl, 0)
  const grossLoss = Math.abs(lossesD.reduce((s, t) => s + t.pnl, 0))
  const netPnl = list.reduce((s, t) => s + t.pnl, 0)
  const profitFactor = grossLoss > 0 ? grossWin / grossLoss : grossWin > 0 ? Infinity : 0
  const sumWinR = winsR.reduce((a, b) => a + b, 0)
  const sumLossR = Math.abs(lossesR.reduce((a, b) => a + b, 0))
  const profitFactorR = sumLossR > 0 ? sumWinR / sumLossR : sumWinR > 0 ? Infinity : 0
  const chrono = [...list].sort((a, b) => ((a.date + (a.time || '')) > (b.date + (b.time || '')) ? 1 : -1))
  let runningPnl = 0
  let peakPnl = 0
  let maxDrawdown = 0
  chrono.forEach((t) => {
    runningPnl += t.pnl
    if (runningPnl > peakPnl) peakPnl = runningPnl
    const dd = peakPnl - runningPnl
    if (dd > maxDrawdown) maxDrawdown = dd
  })
  let maxConsecLosses = 0
  let currentLossRun = 0
  chrono.forEach((t) => {
    if (t.pnl < 0) {
      currentLossRun++
      maxConsecLosses = Math.max(maxConsecLosses, currentLossRun)
    } else {
      currentLossRun = 0
    }
  })
  return {
    n,
    decided,
    rCount: rArr.length,
    rArr,
    winRate,
    avgWinR,
    avgLossR,
    expectancyR,
    medianR: median(rArr),
    netPnl,
    grossWin,
    grossLoss,
    profitFactor,
    profitFactorR,
    largestLoss: lossesD.length ? Math.min(...lossesD.map((t) => t.pnl)) : 0,
    maxDrawdown,
    maxConsecLosses,
    recoveryFactor: maxDrawdown > 0 ? netPnl / maxDrawdown : 0,
    maxWinR: rArr.length ? Math.max(...rArr) : 0,
    maxLossR: rArr.length ? Math.min(...rArr) : 0,
  }
}

export function groupStats(list: Trade[], keyFn: (t: Trade) => string | null | undefined, minTrades = 1) {
  const buckets: Record<string, Trade[]> = {}
  list.forEach((t) => {
    const key = keyFn(t)
    if (key == null || key === '') return
    buckets[key] = buckets[key] || []
    buckets[key].push(t)
  })
  return Object.entries(buckets)
    .map(([label, trades]) => ({ label, trades, ...fxStats(trades) }))
    .filter((g) => g.n >= minTrades)
    .sort((a, b) => b.expectancyR - a.expectancyR)
}

export function edgeBestWorst(
  groups: ReturnType<typeof groupStats>,
  which: 'best' | 'worst'
): { value: string; sub: string } {
  if (!groups.length) return { value: '—', sub: '' }
  const pick = which === 'best' ? groups[0] : groups[groups.length - 1]
  return {
    value: pick.label.length > 16 ? `${pick.label.slice(0, 15)}…` : pick.label,
    sub: `${rTxt(pick.expectancyR)} · ${pick.n} trade${pick.n === 1 ? '' : 's'}`,
  }
}

export function estimateRiskOfRuin(stats: FxStats, bankrollR = 20, runs = 500, horizon = 200): number | null {
  const pool = stats.rArr.filter((r) => !Number.isNaN(r))
  if (pool.length < 5) return null
  let ruinCount = 0
  for (let run = 0; run < runs; run++) {
    let equityR = 0
    let ruined = false
    for (let i = 0; i < horizon; i++) {
      equityR += pool[Math.floor(Math.random() * pool.length)]
      if (equityR <= -bankrollR) {
        ruined = true
        break
      }
    }
    if (ruined) ruinCount++
  }
  return (ruinCount / runs) * 100
}

export function computeEntryEfficiency(list: Trade[]): number | null {
  const usable = list.filter((t) => t.mae != null && t.sl != null && t.r != null)
  if (!usable.length) return null
  const effs = usable.map((t) => {
    const riskPips = calcPips(t.pair, Math.abs(t.entry - (t.sl as number)))
    const heatPips = calcPips(t.pair, Math.abs((t.mae as number) - t.entry))
    return riskPips > 0 ? Math.max(0, 100 - (heatPips / riskPips) * 100) : 100
  })
  return mean(effs)
}

export function todayKey(): string {
  return new Date().toISOString().slice(0, 10)
}

export function monthKey(d = new Date()): string {
  return d.toISOString().slice(0, 7)
}
