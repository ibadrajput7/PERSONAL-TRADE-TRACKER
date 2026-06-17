import type { Trade } from './types'
import { fxStats } from './trade-math'

export function buildJournalSummary(trades: Trade[]) {
  const wins = trades.filter((t) => t.pnl > 0)
  const losses = trades.filter((t) => t.pnl < 0)
  const stats = fxStats(trades)
  const pairPnL = trades.reduce<Record<string, number>>((a, t) => {
    a[t.pair] = (a[t.pair] || 0) + t.pnl
    return a
  }, {})
  const topPair = Object.entries(pairPnL).sort((a, b) => b[1] - a[1])[0] || ['—', 0]
  const worstMood = Object.entries(
    trades.reduce<Record<string, number>>((a, t) => {
      if (t.pnl < 0) a[t.mood] = (a[t.mood] || 0) + 1
      return a
    }, {})
  )[0] || ['—', 0]
  const topMistake = Object.entries(
    trades.reduce<Record<string, number>>((a, t) => {
      if (t.mistake) a[t.mistake] = (a[t.mistake] || 0) + 1
      return a
    }, {})
  ).sort((a, b) => b[1] - a[1])[0] || ['None', 0]
  const topStrategy = Object.entries(
    trades.reduce<Record<string, number>>((a, t) => {
      a[t.strategy] = (a[t.strategy] || 0) + t.pnl
      return a
    }, {})
  ).sort((a, b) => b[1] - a[1])[0] || ['—', 0]

  return {
    totalTrades: trades.length,
    winRate: trades.length ? `${stats.winRate.toFixed(1)}%` : '0%',
    totalPnL: stats.netPnl.toFixed(2),
    avgWin: wins.length ? (wins.reduce((s, t) => s + t.pnl, 0) / wins.length).toFixed(2) : '0',
    avgLoss: losses.length ? (losses.reduce((s, t) => s + t.pnl, 0) / losses.length).toFixed(2) : '0',
    violations: trades.filter((t) => t.followedPlan === 'No').length,
    topPair,
    worstMood,
    topMistake,
    topStrategy,
    expectancyR: stats.rCount ? stats.expectancyR.toFixed(2) : '—',
  }
}

/** Local coach when API is unavailable — mirrors prototype fallback intent */
export function answerFromJournal(question: string, trades: Trade[]): string {
  const summary = buildJournalSummary(trades)
  const q = question.toLowerCase()

  if (!trades.length) {
    return 'Log at least a few trades with stop losses so I can analyze your journal. Start with your best and worst trades from the last two weeks.'
  }

  if (q.includes('best') && (q.includes('setup') || q.includes('strategy'))) {
    return `Your best-performing strategy by net P&L is ${summary.topStrategy[0]} (${summary.topStrategy[1] >= 0 ? '+' : ''}$${Number(summary.topStrategy[1]).toFixed(0)}). Double down on the conditions where you take only those setups.`
  }
  if (q.includes('session') || q.includes('avoid')) {
    const bySession = trades.reduce<Record<string, number>>((a, t) => {
      a[t.session] = (a[t.session] || 0) + t.pnl
      return a
    }, {})
    const worst = Object.entries(bySession).sort((a, b) => a[1] - b[1])[0]
    return worst
      ? `Your weakest session by P&L is ${worst[0]} ($${worst[1].toFixed(0)}). Consider reducing size or skipping that window until you review why.`
      : 'Tag sessions on every trade to see which window hurts you most.'
  }
  if (q.includes('mistake') || q.includes('repeat')) {
    return `Your most logged mistake is "${summary.topMistake[0]}" (${summary.topMistake[1]} times). Pick one concrete rule to stop it — e.g. no moving stops, or mandatory break after a loss.`
  }
  if (q.includes('psychology') || q.includes('emotion') || q.includes('mood')) {
    return `After losses, your mood "${summary.worstMood[0]}" shows up often. Pre-flight your emotional check-in before the next session and do not trade if revenge or FOMO is selected.`
  }
  if (q.includes('win rate') || q.includes('improve')) {
    return `Win rate is ${summary.winRate} with expectancy ${summary.expectancyR}R per trade. Improving win rate alone is not enough — raise average R on winners and cut rule violations (you have ${summary.violations}).`
  }

  return `Across ${summary.totalTrades} trades you are ${Number(summary.totalPnL) >= 0 ? 'up' : 'down'} $${Math.abs(Number(summary.totalPnL)).toFixed(0)} with ${summary.winRate} win rate. Focus on ${summary.topMistake[0] !== 'None' ? `stopping "${summary.topMistake[0]}"` : 'logging mistakes honestly'} and trading only ${summary.topStrategy[0]} when criteria match.`
}
