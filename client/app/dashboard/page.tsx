'use client'

import React from 'react'
import { useSearchParams } from 'next/navigation'
import { Card } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import Link from 'next/link'
import { ExpectancyHero } from '@/components/dashboard/expectancy-hero'
import { SessionPlanner } from '@/components/dashboard/session-planner'
import { MetricGroup } from '@/components/dashboard/metric-group'

interface DashboardMetrics {
  // Expectancy Hero
  expectancyR: number
  profitFactorR: number
  winRate: number
  tradeCount: number

  // Performance
  netPnl: number
  maxDrawdown: number
  avgR: number
  medianR: number

  // Discipline
  checklistAdherence: number
  ruleViolations: number
  processGrade: string
  playbookCompliance: number

  // Edge Discovery
  bestSetup: { name: string; expectancyR: number; count: number } | null
  worstSetup: { name: string; expectancyR: number; count: number } | null
  bestPair: { name: string; expectancyR: number; count: number } | null
  bestSession: { name: string; expectancyR: number; count: number } | null
  bestCondition: { name: string; expectancyR: number; count: number } | null

  // Risk
  largestLoss: number
  maxConsecLosses: number
  riskOfRuin: number | null
  recoveryFactor: number | null

  // Execution
  mfeCaptureWinners: number | null
  entryEfficiency: number | null
  exitEfficiency: number | null
}

// Mock data for testing
const getMockMetrics = (): DashboardMetrics => ({
  // Expectancy Hero
  expectancyR: 0.85,
  profitFactorR: 2.3,
  winRate: 0.58,
  tradeCount: 127,

  // Performance
  netPnl: 4250,
  maxDrawdown: -1850,
  avgR: 0.85,
  medianR: 0.95,

  // Discipline
  checklistAdherence: 87,
  ruleViolations: 3,
  processGrade: 'A-',
  playbookCompliance: 92,

  // Edge Discovery
  bestSetup: { name: 'Pullback-EMA', expectancyR: 1.45, count: 34 },
  worstSetup: { name: 'Breakout-NoZone', expectancyR: -0.25, count: 8 },
  bestPair: { name: 'EURUSD', expectancyR: 1.12, count: 42 },
  bestSession: { name: 'London', expectancyR: 0.95, count: 53 },
  bestCondition: { name: 'Trending', expectancyR: 1.15, count: 68 },

  // Risk
  largestLoss: -1200,
  maxConsecLosses: 4,
  riskOfRuin: 2.5,
  recoveryFactor: 2.3,

  // Execution
  mfeCaptureWinners: 72,
  entryEfficiency: 65,
  exitEfficiency: 58,
})

export default function DashboardPage() {
  const searchParams = useSearchParams()
  const accountId = searchParams.get('account_id')
  const metrics = getMockMetrics()

  const formatPercent = (val: number) => `${(val * 100).toFixed(1)}%`
  const formatCurrency = (val: number) => {
    if (!isFinite(val)) return '—'
    return (val >= 0 ? '+' : '') + '$' + Math.abs(val).toFixed(0).replace(/\B(?=(\d{3})+(?!\d))/g, ',')
  }

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <div className="border-b border-border bg-card sticky top-0 z-40">
        <div className="max-w-7xl mx-auto px-4 py-6">
          <h1 className="text-3xl font-bold">Dashboard</h1>
          <p className="text-muted-foreground mt-1">Your trading performance analytics</p>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 py-8">
        {/* Expectancy Hero */}
        <ExpectancyHero
          expectancyR={metrics.expectancyR}
          profitFactorR={metrics.profitFactorR}
          winRate={metrics.winRate}
          tradeCount={metrics.tradeCount}
          isPositive={metrics.expectancyR >= 0}
        />

        {/* Session Planner */}
        {accountId && <SessionPlanner accountId={accountId} />}

        {/* Performance Section */}
        <MetricGroup
          title="Performance"
          metrics={[
            {
              value: formatCurrency(metrics.netPnl),
              label: 'Net profit',
              tone: metrics.netPnl >= 0 ? 'pos' : 'neg'
            },
            {
              value: metrics.expectancyR >= 0 ? `+${metrics.expectancyR.toFixed(2)}R` : `${metrics.expectancyR.toFixed(2)}R`,
              label: 'Expectancy (R)',
              hint: 'Avg R earned per trade',
              tone: metrics.expectancyR >= 0 ? 'pos' : 'neg'
            },
            {
              value: metrics.profitFactorR === Infinity ? '∞' : metrics.profitFactorR.toFixed(2),
              label: 'Profit factor',
              hint: 'Won R ÷ lost R'
            },
            {
              value: formatPercent(metrics.winRate),
              label: 'Win rate'
            },
            {
              value: metrics.avgR >= 0 ? `+${metrics.avgR.toFixed(2)}R` : `${metrics.avgR.toFixed(2)}R`,
              label: 'Average R',
              sub: `Median ${metrics.medianR >= 0 ? '+' : ''}${metrics.medianR.toFixed(2)}R`
            },
            {
              value: formatCurrency(Math.abs(metrics.maxDrawdown)),
              label: 'Max drawdown',
              hint: 'Largest peak-to-trough drop',
              tone: metrics.maxDrawdown < 0 ? 'neg' : ''
            }
          ]}
        />

        {/* Discipline Section */}
        <MetricGroup
          title="Discipline"
          metrics={[
            {
              value: formatPercent(metrics.checklistAdherence / 100),
              label: 'Checklist adherence',
              tone: metrics.checklistAdherence >= 80 ? 'pos' : (metrics.checklistAdherence < 60 ? 'neg' : '')
            },
            {
              value: metrics.ruleViolations,
              label: 'Rule violations',
              hint: 'Across all trades',
              tone: metrics.ruleViolations > 0 ? 'neg' : 'pos'
            },
            {
              value: metrics.processGrade || '—',
              label: 'Process grade',
              hint: 'Weighted execution quality'
            },
            {
              value: formatPercent(metrics.playbookCompliance / 100),
              label: 'Playbook compliance',
              sub: 'Exact setups only',
              tone: metrics.playbookCompliance >= 70 ? 'pos' : (metrics.playbookCompliance < 50 ? 'neg' : '')
            }
          ]}
        />

        {/* Edge Discovery Section */}
        <MetricGroup
          title="Edge Discovery"
          metrics={[
            {
              value: metrics.bestSetup?.name || '—',
              label: 'Best setup',
              sub: metrics.bestSetup ? `${metrics.bestSetup.expectancyR.toFixed(2)}R · ${metrics.bestSetup.count} trade${metrics.bestSetup.count !== 1 ? 's' : ''}` : '',
              tone: 'pos',
              size: 'sm'
            },
            {
              value: metrics.worstSetup?.name || '—',
              label: 'Worst setup',
              sub: metrics.worstSetup ? `${metrics.worstSetup.expectancyR.toFixed(2)}R · ${metrics.worstSetup.count} trade${metrics.worstSetup.count !== 1 ? 's' : ''}` : '',
              tone: 'neg',
              size: 'sm'
            },
            {
              value: metrics.bestPair?.name || '—',
              label: 'Best pair',
              sub: metrics.bestPair ? `${metrics.bestPair.expectancyR.toFixed(2)}R · ${metrics.bestPair.count} trade${metrics.bestPair.count !== 1 ? 's' : ''}` : '',
              size: 'sm'
            },
            {
              value: metrics.bestSession?.name || '—',
              label: 'Best session',
              sub: metrics.bestSession ? `${metrics.bestSession.expectancyR.toFixed(2)}R · ${metrics.bestSession.count} trade${metrics.bestSession.count !== 1 ? 's' : ''}` : '',
              size: 'sm'
            },
            {
              value: metrics.bestCondition?.name || '—',
              label: 'Best condition',
              sub: metrics.bestCondition ? `${metrics.bestCondition.expectancyR.toFixed(2)}R · ${metrics.bestCondition.count} trade${metrics.bestCondition.count !== 1 ? 's' : ''}` : '',
              size: 'sm'
            }
          ]}
        />

        {/* Risk Section */}
        <MetricGroup
          title="Risk"
          metrics={[
            {
              value: formatCurrency(Math.abs(metrics.largestLoss)),
              label: 'Largest loss',
              tone: metrics.largestLoss < 0 ? 'neg' : ''
            },
            {
              value: metrics.maxConsecLosses,
              label: 'Consecutive losses',
              hint: 'Worst losing streak',
              tone: metrics.maxConsecLosses >= 4 ? 'neg' : ''
            },
            {
              value: metrics.riskOfRuin !== null ? formatPercent(metrics.riskOfRuin / 100) : '—',
              label: 'Risk of ruin',
              hint: 'Monte Carlo, 20R bankroll',
              tone: metrics.riskOfRuin !== null && metrics.riskOfRuin > 10 ? 'neg' : (metrics.riskOfRuin !== null ? 'pos' : '')
            },
            {
              value: metrics.recoveryFactor !== null ? metrics.recoveryFactor.toFixed(2) : '—',
              label: 'Recovery factor',
              hint: 'Net profit ÷ max drawdown'
            }
          ]}
        />

        {/* Execution Section */}
        <MetricGroup
          title="Execution"
          metrics={[
            {
              value: metrics.mfeCaptureWinners !== null ? `${Math.round(metrics.mfeCaptureWinners)}%` : '—',
              label: 'MFE capture (winners)',
              hint: 'Of the favourable move, how much you banked',
              tone: metrics.mfeCaptureWinners !== null && metrics.mfeCaptureWinners >= 60 ? 'pos' : (metrics.mfeCaptureWinners !== null && metrics.mfeCaptureWinners < 40 ? 'neg' : '')
            },
            {
              value: metrics.entryEfficiency !== null ? `${Math.round(metrics.entryEfficiency)}%` : '—',
              label: 'Entry efficiency',
              hint: 'How little heat your entries took'
            },
            {
              value: metrics.exitEfficiency !== null ? `${Math.round(metrics.exitEfficiency)}%` : '—',
              label: 'Exit efficiency',
              sub: 'Log MFE to track'
            }
          ]}
        />

        {/* Recent Trades */}
        <Card className="mt-8 p-6">
          <div className="flex items-center gap-3 mb-4">
            <div className="w-2 h-2 bg-red-500 rounded-full"></div>
            <h3 className="text-sm font-bold uppercase tracking-wide text-muted-foreground">Recent trades</h3>
          </div>
          <p className="text-sm text-muted-foreground">Recent trades data will be displayed here</p>
        </Card>

        {/* Quick Links */}
        <div className="mt-8 flex gap-4">
          {accountId && (
            <>
              <Link href={`/dashboard/log-trade?account_id=${accountId}`}>
                <Button>+ Log New Trade</Button>
              </Link>
              <Link href={`/dashboard/trades?account_id=${accountId}`}>
                <Button variant="outline">View All Trades</Button>
              </Link>
            </>
          )}
        </div>
      </div>
    </div>
  )
}

