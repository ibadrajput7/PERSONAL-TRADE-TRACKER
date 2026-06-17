'use client'

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import { Badge } from '@/components/ui/badge'

const mockTrades = [
  {
    id: 1,
    symbol: 'EURUSD',
    entry: 1.0850,
    exit: 1.0920,
    type: 'Long',
    result: 'Win',
    pnl: 700,
    rr: 2.5,
    date: '2024-02-26',
  },
  {
    id: 2,
    symbol: 'GBPUSD',
    entry: 1.2650,
    exit: 1.2580,
    type: 'Short',
    result: 'Loss',
    pnl: -420,
    rr: 1.2,
    date: '2024-02-25',
  },
  {
    id: 3,
    symbol: 'USDJPY',
    entry: 149.50,
    exit: 150.20,
    type: 'Long',
    result: 'Win',
    pnl: 1050,
    rr: 3.0,
    date: '2024-02-24',
  },
  {
    id: 4,
    symbol: 'AUDUSD',
    entry: 0.6580,
    exit: 0.6540,
    type: 'Short',
    result: 'Loss',
    pnl: -280,
    rr: 1.4,
    date: '2024-02-23',
  },
  {
    id: 5,
    symbol: 'NZDUSD',
    entry: 0.6120,
    exit: 0.6200,
    type: 'Long',
    result: 'Win',
    pnl: 550,
    rr: 2.1,
    date: '2024-02-22',
  },
]

export function TradeHistoryTable() {
  return (
    <Card className="bg-card">
      <CardHeader>
        <CardTitle>Recent Trades</CardTitle>
        <CardDescription>Your last 5 executed trades</CardDescription>
      </CardHeader>
      <CardContent>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Symbol</TableHead>
              <TableHead>Type</TableHead>
              <TableHead>Entry</TableHead>
              <TableHead>Exit</TableHead>
              <TableHead>Result</TableHead>
              <TableHead>P&L</TableHead>
              <TableHead>R/R</TableHead>
              <TableHead>Date</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {mockTrades.map((trade) => (
              <TableRow key={trade.id}>
                <TableCell className="font-semibold">{trade.symbol}</TableCell>
                <TableCell>
                  <Badge variant={trade.type === 'Long' ? 'default' : 'secondary'}>
                    {trade.type}
                  </Badge>
                </TableCell>
                <TableCell>{trade.entry}</TableCell>
                <TableCell>{trade.exit}</TableCell>
                <TableCell>
                  <Badge
                    variant={trade.result === 'Win' ? 'default' : 'destructive'}
                    className={trade.result === 'Win' ? 'bg-green-600' : 'bg-red-600'}
                  >
                    {trade.result}
                  </Badge>
                </TableCell>
                <TableCell className={trade.pnl > 0 ? 'text-green-600 font-semibold' : 'text-red-600 font-semibold'}>
                  ${trade.pnl}
                </TableCell>
                <TableCell>{trade.rr}:1</TableCell>
                <TableCell className="text-muted-foreground">{trade.date}</TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </CardContent>
    </Card>
  )
}
