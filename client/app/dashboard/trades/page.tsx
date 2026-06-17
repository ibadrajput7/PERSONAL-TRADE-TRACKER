'use client'

import React, { useState, useEffect } from 'react'
import { useRouter, useSearchParams } from 'next/navigation'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { Spinner } from '@/components/ui/spinner'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { Badge } from '@/components/ui/badge'

interface Trade {
  id: number
  pair: string
  direction: string
  entry: number
  exit: number
  sl: number | null
  tp: number | null
  pnl: number
  r_multiple: number | null
  outcome: string
  strategy: string
  session_type: string
  timeframe: string
  confidence_level: number | null
  date: string
  time: string | null
  created_at: string
}

interface TradeListResponse {
  trades: Trade[]
  total: number
  skip: number
  limit: number
}

export default function TradesPage() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const accountId = searchParams.get('account_id')

  const [trades, setTrades] = useState<Trade[]>([])
  const [total, setTotal] = useState(0)
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const [filters, setFilters] = useState({
    pair: '',
    strategy: '',
    outcome: '',
    dateFrom: '',
    dateTo: '',
  })

  const [skip, setSkip] = useState(0)
  const limit = 20

  useEffect(() => {
    if (!accountId) return
    loadTrades()
  }, [accountId, skip, filters])

  const loadTrades = async () => {
    if (!accountId) return
    setIsLoading(true)
    setError(null)

    try {
      const token = localStorage.getItem('access_token')
      if (!token) {
        setError('Authentication token not found')
        setIsLoading(false)
        return
      }

      const params = new URLSearchParams({
        skip: skip.toString(),
        limit: limit.toString(),
      })

      if (filters.pair) params.append('pair', filters.pair)
      if (filters.strategy) params.append('strategy', filters.strategy)
      if (filters.outcome) params.append('outcome', filters.outcome)
      if (filters.dateFrom) params.append('date_from', filters.dateFrom)
      if (filters.dateTo) params.append('date_to', filters.dateTo)

      const response = await fetch(`http://localhost:8000/v1/accounts/${accountId}/trades?${params}`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      })

      if (!response.ok) {
        throw new Error('Failed to load trades')
      }

      const data: TradeListResponse = await response.json()
      setTrades(data.trades)
      setTotal(data.total)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load trades')
    } finally {
      setIsLoading(false)
    }
  }

  const handleFilterChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target
    setFilters((prev) => ({
      ...prev,
      [name]: value,
    }))
    setSkip(0)
  }

  const handleResetFilters = () => {
    setFilters({
      pair: '',
      strategy: '',
      outcome: '',
      dateFrom: '',
      dateTo: '',
    })
    setSkip(0)
  }

  const currentPage = Math.floor(skip / limit) + 1
  const totalPages = Math.ceil(total / limit)

  const getOutcomeColor = (outcome: string) => {
    switch (outcome.toLowerCase()) {
      case 'win':
        return 'bg-green-100 text-green-800'
      case 'loss':
        return 'bg-red-100 text-red-800'
      case 'breakeven':
        return 'bg-gray-100 text-gray-800'
      default:
        return 'bg-gray-100 text-gray-800'
    }
  }

  const getDirectionIcon = (direction: string) => (direction === 'LONG' ? '↑' : '↓')
  const getDirectionColor = (direction: string) => (direction === 'LONG' ? 'text-green-600' : 'text-red-600')

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <div className="border-b border-border bg-card sticky top-0 z-40">
        <div className="max-w-7xl mx-auto px-4 py-6 flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold">Trades</h1>
            <p className="text-muted-foreground mt-1">View and manage your trading history</p>
          </div>
          <Button onClick={() => router.push(`/dashboard/log-trade?account_id=${accountId}`)}>
            + Log New Trade
          </Button>
        </div>
      </div>

      {/* Content */}
      <div className="max-w-7xl mx-auto px-4 py-8">
        {error && (
          <Alert className="mb-6 border-red-200 bg-red-50">
            <AlertDescription className="text-red-800">{error}</AlertDescription>
          </Alert>
        )}

        {/* Filters */}
        <Card className="p-6 mb-6">
          <h2 className="text-lg font-semibold mb-4">Filters</h2>
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4">
            <div>
              <label className="text-sm font-medium">Pair</label>
              <Input
                name="pair"
                placeholder="e.g. EUR/USD"
                value={filters.pair}
                onChange={handleFilterChange}
                className="mt-1"
              />
            </div>
            <div>
              <label className="text-sm font-medium">Strategy</label>
              <Input
                name="strategy"
                placeholder="e.g. Breakout"
                value={filters.strategy}
                onChange={handleFilterChange}
                className="mt-1"
              />
            </div>
            <div>
              <label className="text-sm font-medium">Outcome</label>
              <select
                name="outcome"
                value={filters.outcome}
                onChange={handleFilterChange}
                className="mt-1 w-full h-9 px-3 text-sm border border-input rounded-md"
              >
                <option value="">All</option>
                <option value="Win">Win</option>
                <option value="Loss">Loss</option>
                <option value="Breakeven">Breakeven</option>
              </select>
            </div>
            <div>
              <label className="text-sm font-medium">From Date</label>
              <Input
                name="dateFrom"
                type="date"
                value={filters.dateFrom}
                onChange={handleFilterChange}
                className="mt-1"
              />
            </div>
            <div>
              <label className="text-sm font-medium">To Date</label>
              <Input
                name="dateTo"
                type="date"
                value={filters.dateTo}
                onChange={handleFilterChange}
                className="mt-1"
              />
            </div>
          </div>
          <div className="mt-4 flex gap-2">
            <Button variant="outline" onClick={handleResetFilters}>
              Reset Filters
            </Button>
            <Button onClick={loadTrades} disabled={isLoading}>
              {isLoading ? <Spinner className="w-4 h-4 mr-2" /> : null}
              Apply
            </Button>
          </div>
        </Card>

        {/* Stats */}
        {trades.length > 0 && (
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
            <Card className="p-4">
              <p className="text-xs text-muted-foreground">Total Trades</p>
              <p className="text-2xl font-bold mt-1">{total}</p>
            </Card>
            <Card className="p-4">
              <p className="text-xs text-muted-foreground">Wins</p>
              <p className="text-2xl font-bold mt-1 text-green-600">
                {trades.filter((t) => t.outcome === 'Win').length}
              </p>
            </Card>
            <Card className="p-4">
              <p className="text-xs text-muted-foreground">Losses</p>
              <p className="text-2xl font-bold mt-1 text-red-600">
                {trades.filter((t) => t.outcome === 'Loss').length}
              </p>
            </Card>
            <Card className="p-4">
              <p className="text-xs text-muted-foreground">Total P&L</p>
              <p className={`text-2xl font-bold mt-1 ${trades.reduce((sum, t) => sum + t.pnl, 0) > 0 ? 'text-green-600' : 'text-red-600'}`}>
                ${trades.reduce((sum, t) => sum + t.pnl, 0).toFixed(2)}
              </p>
            </Card>
          </div>
        )}

        {/* Trades Table */}
        {isLoading ? (
          <div className="flex justify-center py-12">
            <Spinner />
          </div>
        ) : trades.length === 0 ? (
          <Card className="p-12 text-center">
            <p className="text-muted-foreground mb-4">No trades found</p>
            <Button onClick={() => router.push(`/dashboard/log-trade?account_id=${accountId}`)}>
              + Log Your First Trade
            </Button>
          </Card>
        ) : (
          <>
            <Card className="overflow-hidden">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Date</TableHead>
                    <TableHead>Pair</TableHead>
                    <TableHead>Direction</TableHead>
                    <TableHead>Entry</TableHead>
                    <TableHead>Exit</TableHead>
                    <TableHead>P&L</TableHead>
                    <TableHead>R-Multiple</TableHead>
                    <TableHead>Outcome</TableHead>
                    <TableHead>Strategy</TableHead>
                    <TableHead>Action</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {trades.map((trade) => (
                    <TableRow key={trade.id}>
                      <TableCell className="text-sm">{new Date(trade.date).toLocaleDateString()}</TableCell>
                      <TableCell className="font-medium">{trade.pair}</TableCell>
                      <TableCell className={`font-semibold ${getDirectionColor(trade.direction)}`}>
                        {trade.direction} {getDirectionIcon(trade.direction)}
                      </TableCell>
                      <TableCell className="text-sm">{trade.entry.toFixed(5)}</TableCell>
                      <TableCell className="text-sm">{trade.exit.toFixed(5)}</TableCell>
                      <TableCell className={`font-semibold ${trade.pnl > 0 ? 'text-green-600' : trade.pnl < 0 ? 'text-red-600' : 'text-gray-600'}`}>
                        ${trade.pnl.toFixed(2)}
                      </TableCell>
                      <TableCell className="text-sm">
                        {trade.r_multiple !== null ? `${trade.r_multiple.toFixed(2)}R` : '—'}
                      </TableCell>
                      <TableCell>
                        <Badge className={getOutcomeColor(trade.outcome)}>{trade.outcome}</Badge>
                      </TableCell>
                      <TableCell className="text-sm">{trade.strategy}</TableCell>
                      <TableCell>
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => router.push(`/dashboard/trades/${trade.id}?account_id=${accountId}`)}
                        >
                          View
                        </Button>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </Card>

            {/* Pagination */}
            <div className="mt-6 flex items-center justify-between">
              <div className="text-sm text-muted-foreground">
                Showing {skip + 1} to {Math.min(skip + limit, total)} of {total} trades
              </div>
              <div className="flex gap-2">
                <Button
                  variant="outline"
                  onClick={() => setSkip(Math.max(0, skip - limit))}
                  disabled={skip === 0}
                >
                  ← Previous
                </Button>
                <div className="flex items-center gap-2">
                  <span className="text-sm">
                    Page {currentPage} of {totalPages}
                  </span>
                </div>
                <Button
                  variant="outline"
                  onClick={() => setSkip(skip + limit)}
                  disabled={skip + limit >= total}
                >
                  Next →
                </Button>
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  )
}
