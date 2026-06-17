'use client'

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { PieChart, Pie, Cell, Legend, Tooltip, ResponsiveContainer } from 'recharts'

const winLossData = [
  { name: 'Wins', value: 74, color: 'var(--chart-1)' },
  { name: 'Losses', value: 53, color: 'var(--destructive)' },
]

export function RiskMetrics() {
  return (
    <Card className="bg-card">
      <CardHeader>
        <CardTitle>Win/Loss Ratio</CardTitle>
        <CardDescription>Trading outcomes breakdown</CardDescription>
      </CardHeader>
      <CardContent>
        <div className="h-[300px]">
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie
                data={winLossData}
                cx="50%"
                cy="50%"
                labelLine={false}
                label={({ name, value }) => `${name}: ${value}`}
                outerRadius={80}
                fill="#8884d8"
                dataKey="value"
              >
                {winLossData.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={entry.color} />
                ))}
              </Pie>
              <Tooltip formatter={(value) => `${value} trades`} />
            </PieChart>
          </ResponsiveContainer>
        </div>
        <div className="mt-4 space-y-3 text-sm">
          <div className="flex items-center justify-between">
            <span className="text-muted-foreground">Win Rate</span>
            <span className="font-semibold text-foreground">58.3%</span>
          </div>
          <div className="flex items-center justify-between">
            <span className="text-muted-foreground">Expected Value</span>
            <span className="font-semibold text-foreground">+$45.20</span>
          </div>
          <div className="flex items-center justify-between">
            <span className="text-muted-foreground">Profit Factor</span>
            <span className="font-semibold text-foreground">1.82</span>
          </div>
        </div>
      </CardContent>
    </Card>
  )
}
