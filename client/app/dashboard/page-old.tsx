'use client'

import React, { useState, useEffect } from 'react'
import { useSearchParams } from 'next/navigation'
import { Card } from '@/components/ui/card'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { Spinner } from '@/components/ui/spinner'
import { Button } from '@/components/ui/button'
import Link from 'next/link'

interface DashboardMetrics {
  performance: {
    wins: number
    losses: number
    breakevens: number
    win_rate: number
    total_pnl: number
    avg_pnl: number
    best_trade: number
    worst_trade: number
    consecutive_wins: number
    consecutive_losses: number
    profit_factor: number
  }
  risk: {
    avg_rr: number
    avg_risk_amount: number
    largest_win: number
    largest_loss: number
    expected_value: number
  }
  process: {
    avg_checklist_score: number
    grade_a_count: number
    grade_b_count: number
    grade_c_count: number
    grade_f_count: number
    process_adherence: number
  }
  edge: {
    by_strategy: Array<{
      strategy: string
      wins: number
      losses: number
      win_rate: number
      total_pnl: number
    }>
    by_pair: Array<{
      pair: string
      wins: number
      losses: number
      win_rate: number
      total_pnl: number
    }>
  }
  equity_curve: Array<{
    date: string
    cumulative_pnl: number
  }>
}

export default function DashboardPage() {
  const searchParams = useSearchParams()
  const accountId = searchParams.get('account_id')

  const [metrics, setMetrics] = useState<DashboardMetrics | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    // Initialize with empty/zero data to show UI
    setIsLoading(false)
    // Start with no metrics to show empty state
    setMetrics(null)
  }, [accountId])

  const formatPercent = (val: number) => `${(val * 100).toFixed(1)}%`
  const formatCurrency = (val: number) => `$${val.toFixed(2)}`

  if (isLoading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <Spinner />
      </div>
    )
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

      <div className="max-w-7xl mx-auto px-4 py-8 space-y-8">
        {/* Expectancy Hero */}
        <Card className="p-8 bg-gradient-to-r from-emerald-50 to-blue-50 border-0">
          <div className="grid grid-cols-2 gap-8">
            <div>
              <div className="text-5xl font-bold text-gray-900 mb-2">—</div>
              <p className="text-xs uppercase tracking-widest text-gray-500 font-semibold">Expected R per trade</p>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="text-center">
                <div className="text-lg font-bold text-gray-900">—</div>
                <p className="text-xs text-gray-500 uppercase mt-1">Win rate</p>
              </div>
              <div className="text-center">
                <div className="text-lg font-bold text-gray-900">—</div>
                <p className="text-xs text-gray-500 uppercase mt-1">Avg Win</p>
              </div>
              <div className="text-center">
                <div className="text-lg font-bold text-gray-900">—</div>
                <p className="text-xs text-gray-500 uppercase mt-1">Avg Loss</p>
              </div>
              <div className="text-center">
                <div className="text-lg font-bold text-gray-900">—</div>
                <p className="text-xs text-gray-500 uppercase mt-1">Profit Factor</p>
              </div>
            </div>
          </div>
        </Card>

        {/* Daily Session Plan */}
        <Card className="p-6 border-l-4 border-l-blue-500">
          <div className="flex items-center gap-3 mb-6">
            <div className="w-2 h-2 rounded-full bg-blue-600"></div>
            <h3 className="font-semibold text-sm uppercase tracking-wide text-gray-700">Today's session plan</h3>
          </div>
          <div className="space-y-4">
            <div className="grid grid-cols-3 gap-4">
              <div>
                <label className="text-xs text-gray-600 font-semibold mb-2 block uppercase">Daily bias</label>
                <select className="w-full px-3 py-2 border border-gray-200 rounded text-sm">
                  <option>— not set —</option>
                  <option>Bullish</option>
                  <option>Bearish</option>
                  <option>Neutral / range</option>
                </select>
              </div>
              <div className="col-span-2">
                <label className="text-xs text-gray-600 font-semibold mb-2 block uppercase">Key levels</label>
                <input
                  type="text"
                  placeholder="e.g. London high 1.0920 · PDL 1.0845 · daily pivot 1.0888"
                  className="w-full px-3 py-2 border border-gray-200 rounded text-sm"
                />
              </div>
            </div>
            <div>
              <label className="text-xs text-gray-600 font-semibold mb-2 block uppercase">Session narrative — the one scenario you're trading</label>
              <input
                type="text"
                placeholder="e.g. Long above London high after a liquidity sweep of Asia low"
                className="w-full px-3 py-2 border border-gray-200 rounded text-sm"
              />
            </div>
            <button className="text-xs px-3 py-1.5 border border-blue-200 text-blue-600 rounded hover:bg-blue-50">
              Save plan
            </button>
          </div>
        </Card>

        {/* Charts Section */}
        <div className="grid grid-cols-2 gap-6">
          <Card className="p-6">
            <div className="flex items-center gap-2 mb-4">
              <div className="w-2 h-2 rounded-full bg-green-600"></div>
              <h4 className="text-xs font-semibold uppercase text-gray-700">Equity curve</h4>
            </div>
            <div className="h-40 bg-gray-50 rounded flex items-center justify-center text-sm text-gray-400">
              Chart placeholder
            </div>
          </Card>
          <Card className="p-6">
            <div className="flex items-center gap-2 mb-4">
              <div className="w-2 h-2 rounded-full bg-purple-600"></div>
              <h4 className="text-xs font-semibold uppercase text-gray-700">Tiltmeter — discipline</h4>
            </div>
            <div className="h-40 bg-gray-50 rounded flex items-center justify-center text-sm text-gray-400">
              Chart placeholder
            </div>
          </Card>
        </div>

        <div className="grid grid-cols-2 gap-6">
          <Card className="p-6">
            <div className="flex items-center gap-2 mb-4">
              <div className="w-2 h-2 rounded-full bg-amber-600"></div>
              <h4 className="text-xs font-semibold uppercase text-gray-700">P&L by pair</h4>
            </div>
            <div className="h-40 bg-gray-50 rounded flex items-center justify-center text-sm text-gray-400">
              Chart placeholder
            </div>
          </Card>
          <Card className="p-6">
            <div className="flex items-center gap-2 mb-4">
              <div className="w-2 h-2 rounded-full bg-blue-600"></div>
              <h4 className="text-xs font-semibold uppercase text-gray-700">P&L by session</h4>
            </div>
            <div className="h-40 bg-gray-50 rounded flex items-center justify-center text-sm text-gray-400">
              Chart placeholder
            </div>
          </Card>
        </div>

        {!metrics ? (
          <div className="text-center py-16">
            <p className="text-muted-foreground mb-4 text-lg">No trading data available yet</p>
            <Link href={`/dashboard/log-trade?account_id=${accountId}`}>
              <Button>+ Log Your First Trade</Button>
            </Link>
          </div>
        ) : (
          <>
            {/* Grouped Metric Sections */}
            
            {/* Performance Metrics */}
            <div>
              <div className="flex items-center gap-3 mb-6">
                <p className="text-xs font-bold uppercase tracking-widest text-gray-700">Performance</p>
                <div className="flex-1 h-px bg-gray-200"></div>
              </div>
              <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4">
                <Card className="p-4 border-l-4 border-l-green-500">
                  <p className="text-xs text-gray-600 font-semibold uppercase mb-2">Win Rate</p>
                  <p className="text-2xl font-bold text-green-600">—</p>
                  <p className="text-xs text-gray-500 mt-1">0W / 0L</p>
                </Card>
                <Card className="p-4 border-l-4 border-l-green-500">
                  <p className="text-xs text-gray-600 font-semibold uppercase mb-2">Total P&L</p>
                  <p className="text-2xl font-bold text-green-600">—</p>
                  <p className="text-xs text-gray-500 mt-1">All Time</p>
                </Card>
                <Card className="p-4 border-l-4 border-l-green-500">
                  <p className="text-xs text-gray-600 font-semibold uppercase mb-2">Avg Trade</p>
                  <p className="text-2xl font-bold text-gray-900">—</p>
                  <p className="text-xs text-gray-500 mt-1">Per Trade</p>
                </Card>
                <Card className="p-4 border-l-4 border-l-green-500">
                  <p className="text-xs text-gray-600 font-semibold uppercase mb-2">Best Trade</p>
                  <p className="text-2xl font-bold text-green-600">—</p>
                  <p className="text-xs text-gray-500 mt-1">Max Win</p>
                </Card>
                <Card className="p-4 border-l-4 border-l-green-500">
                  <p className="text-xs text-gray-600 font-semibold uppercase mb-2">Worst Trade</p>
                  <p className="text-2xl font-bold text-red-600">—</p>
                  <p className="text-xs text-gray-500 mt-1">Max Loss</p>
                </Card>
              </div>
            </div>

            {/* Discipline Metrics */}
            <div>
              <div className="flex items-center gap-3 mb-6">
                <p className="text-xs font-bold uppercase tracking-widest text-gray-700">Discipline</p>
                <div className="flex-1 h-px bg-gray-200"></div>
              </div>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                <Card className="p-4 border-l-4 border-l-purple-500">
                  <p className="text-xs text-gray-600 font-semibold uppercase mb-2">Checklist Avg</p>
                  <p className="text-2xl font-bold text-purple-600">—</p>
                  <p className="text-xs text-gray-500 mt-1">Adherence</p>
                </Card>
                <Card className="p-4 border-l-4 border-l-purple-500">
                  <p className="text-xs text-gray-600 font-semibold uppercase mb-2">Discipline Score</p>
                  <p className="text-2xl font-bold text-purple-600">—</p>
                  <p className="text-xs text-gray-500 mt-1">Current</p>
                </Card>
                <Card className="p-4 border-l-4 border-l-purple-500">
                  <p className="text-xs text-gray-600 font-semibold uppercase mb-2">Rule Violations</p>
                  <p className="text-2xl font-bold text-purple-600">—</p>
                  <p className="text-xs text-gray-500 mt-1">This Month</p>
                </Card>
                <Card className="p-4 border-l-4 border-l-purple-500">
                  <p className="text-xs text-gray-600 font-semibold uppercase mb-2">Consecutive Wins</p>
                  <p className="text-2xl font-bold text-purple-600">—</p>
                  <p className="text-xs text-gray-500 mt-1">Streak</p>
                </Card>
              </div>
            </div>

            {/* Edge Discovery */}
            <div>
              <div className="flex items-center gap-3 mb-6">
                <p className="text-xs font-bold uppercase tracking-widest text-gray-700">Edge Discovery</p>
                <div className="flex-1 h-px bg-gray-200"></div>
              </div>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                <Card className="p-4 border-l-4 border-l-amber-500">
                  <p className="text-xs text-gray-600 font-semibold uppercase mb-2">Expectancy</p>
                  <p className="text-2xl font-bold text-amber-600">—</p>
                  <p className="text-xs text-gray-500 mt-1">R per trade</p>
                </Card>
                <Card className="p-4 border-l-4 border-l-amber-500">
                  <p className="text-xs text-gray-600 font-semibold uppercase mb-2">Playbook Trades</p>
                  <p className="text-2xl font-bold text-amber-600">—</p>
                  <p className="text-xs text-gray-500 mt-1">% of total</p>
                </Card>
                <Card className="p-4 border-l-4 border-l-amber-500">
                  <p className="text-xs text-gray-600 font-semibold uppercase mb-2">Best Setup</p>
                  <p className="text-2xl font-bold text-amber-600">—</p>
                  <p className="text-xs text-gray-500 mt-1">Win rate</p>
                </Card>
                <Card className="p-4 border-l-4 border-l-amber-500">
                  <p className="text-xs text-gray-600 font-semibold uppercase mb-2">Worst Setup</p>
                  <p className="text-2xl font-bold text-amber-600">—</p>
                  <p className="text-xs text-gray-500 mt-1">Win rate</p>
                </Card>
              </div>
            </div>

            {/* Risk Metrics */}
            <div>
              <div className="flex items-center gap-3 mb-6">
                <p className="text-xs font-bold uppercase tracking-widest text-gray-700">Risk</p>
                <div className="flex-1 h-px bg-gray-200"></div>
              </div>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                <Card className="p-4 border-l-4 border-l-red-500">
                  <p className="text-xs text-gray-600 font-semibold uppercase mb-2">Avg R:R</p>
                  <p className="text-2xl font-bold text-red-600">—</p>
                  <p className="text-xs text-gray-500 mt-1">Risk:Reward</p>
                </Card>
                <Card className="p-4 border-l-4 border-l-red-500">
                  <p className="text-xs text-gray-600 font-semibold uppercase mb-2">Avg Risk</p>
                  <p className="text-2xl font-bold text-red-600">—</p>
                  <p className="text-xs text-gray-500 mt-1">Per Trade</p>
                </Card>
                <Card className="p-4 border-l-4 border-l-red-500">
                  <p className="text-xs text-gray-600 font-semibold uppercase mb-2">Max Drawdown</p>
                  <p className="text-2xl font-bold text-red-600">—</p>
                  <p className="text-xs text-gray-500 mt-1">On account</p>
                </Card>
                <Card className="p-4 border-l-4 border-l-red-500">
                  <p className="text-xs text-gray-600 font-semibold uppercase mb-2">Profit Factor</p>
                  <p className="text-2xl font-bold text-red-600">—</p>
                  <p className="text-xs text-gray-500 mt-1">Wins / Losses</p>
                </Card>
              </div>
            </div>

            {/* Execution Metrics */}
            <div>
              <div className="flex items-center gap-3 mb-6">
                <p className="text-xs font-bold uppercase tracking-widest text-gray-700">Execution</p>
                <div className="flex-1 h-px bg-gray-200"></div>
              </div>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                <Card className="p-4 border-l-4 border-l-blue-500">
                  <p className="text-xs text-gray-600 font-semibold uppercase mb-2">Avg Grade</p>
                  <p className="text-2xl font-bold text-blue-600">—</p>
                  <p className="text-xs text-gray-500 mt-1">Trade quality</p>
                </Card>
                <Card className="p-4 border-l-4 border-l-blue-500">
                  <p className="text-xs text-gray-600 font-semibold uppercase mb-2">Plan Adherence</p>
                  <p className="text-2xl font-bold text-blue-600">—</p>
                  <p className="text-xs text-gray-500 mt-1">% following plan</p>
                </Card>
                <Card className="p-4 border-l-4 border-l-blue-500">
                  <p className="text-xs text-gray-600 font-semibold uppercase mb-2">Avg Holding</p>
                  <p className="text-2xl font-bold text-blue-600">—</p>
                  <p className="text-xs text-gray-500 mt-1">Minutes</p>
                </Card>
                <Card className="p-4 border-l-4 border-l-blue-500">
                  <p className="text-xs text-gray-600 font-semibold uppercase mb-2">Total Trades</p>
                  <p className="text-2xl font-bold text-blue-600">—</p>
                  <p className="text-xs text-gray-500 mt-1">All time</p>
                </Card>
              </div>
            </div>

            {/* Recent Trades */}
            <Card className="p-6">
              <div className="flex items-center gap-2 mb-6">
                <div className="w-2 h-2 rounded-full bg-red-600"></div>
                <h4 className="text-xs font-semibold uppercase text-gray-700">Recent trades</h4>
              </div>
              <div className="text-center py-8 text-sm text-gray-400">
                No trades logged yet
              </div>
            </Card>
            <section className="bg-card border border-border rounded-lg p-6">
              <h2 className="text-lg font-semibold mb-4">Quick Links</h2>
              <div className="flex gap-4 flex-wrap">
                <Link href={`/dashboard/log-trade?account_id=${accountId}`}>
                  <Button>+ Log New Trade</Button>
                </Link>
                <Link href={`/dashboard/trades?account_id=${accountId}`}>
                  <Button variant="outline">View All Trades</Button>
                </Link>
              </div>
            </section>
          </>
        )}
      </div>
    </div>
  )
}
