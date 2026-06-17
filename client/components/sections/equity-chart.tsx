'use client'

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts'

const data = [
  { date: 'Jan 1', equity: 10000, drawdown: 0 },
  { date: 'Jan 8', equity: 10500, drawdown: -2 },
  { date: 'Jan 15', equity: 11200, drawdown: 0 },
  { date: 'Jan 22', equity: 10900, drawdown: -2.7 },
  { date: 'Jan 29', equity: 12100, drawdown: 0 },
  { date: 'Feb 5', equity: 12800, drawdown: 0 },
  { date: 'Feb 12', equity: 12300, drawdown: -3.9 },
  { date: 'Feb 19', equity: 13500, drawdown: 0 },
  { date: 'Feb 26', equity: 14200, drawdown: 0 },
]

export function EquityChart() {
  return (
    <Card className="bg-card">
      <CardHeader>
        <CardTitle>Equity Curve</CardTitle>
        <CardDescription>Your account growth over time</CardDescription>
      </CardHeader>
      <CardContent>
        <div className="h-[400px]">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={data}>
              <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
              <XAxis 
                dataKey="date" 
                stroke="var(--muted-foreground)"
                style={{ fontSize: '12px' }}
              />
              <YAxis 
                stroke="var(--muted-foreground)"
                style={{ fontSize: '12px' }}
                tickFormatter={(value: number) => `$${value.toLocaleString()}`}
              />
              <Tooltip 
                contentStyle={{
                  backgroundColor: 'var(--card)',
                  border: `1px solid var(--border)`,
                  borderRadius: '8px',
                }}
                formatter={(value) => `$${value.toLocaleString()}`}
              />
              <Legend />
              <Line 
                type="monotone" 
                dataKey="equity" 
                stroke="var(--chart-1)" 
                strokeWidth={2}
                dot={false}
                name="Account Equity"
              />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </CardContent>
    </Card>
  )
}
