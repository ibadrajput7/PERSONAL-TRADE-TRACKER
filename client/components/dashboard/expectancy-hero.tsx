'use client'

import React from 'react'
import { Card } from '@/components/ui/card'

interface ExpectancyHeroProps {
  expectancyR: number
  profitFactorR: number
  winRate: number
  tradeCount: number
  isPositive: boolean
}

export function ExpectancyHero({
  expectancyR,
  profitFactorR,
  winRate,
  tradeCount,
  isPositive
}: ExpectancyHeroProps) {
  const formatR = (val: number) => {
    if (!isFinite(val)) return '∞'
    return val >= 0 ? `+${val.toFixed(2)}R` : `${val.toFixed(2)}R`
  }

  return (
    <div className="mb-6 p-6 rounded-lg border border-border bg-gradient-to-r from-green-50 to-blue-50 dark:from-green-950/20 dark:to-blue-950/20">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        <div>
          <div className={`text-5xl font-bold mb-2 ${isPositive ? 'text-green-600' : 'text-red-600'}`}>
            {formatR(expectancyR)}
          </div>
          <p className="text-sm text-muted-foreground">Expected R per trade</p>
          <p className="text-xs text-muted-foreground mt-2 max-w-xs">
            {isPositive
              ? `You earn ${formatR(expectancyR)} on average per trade risked`
              : `You lose ${Math.abs(expectancyR).toFixed(2)}R on average per trade — the system is net negative`}
          </p>
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div>
            <p className="text-lg font-bold text-foreground">{profitFactorR === Infinity ? '∞' : profitFactorR.toFixed(2)}</p>
            <p className="text-xs text-muted-foreground">Profit factor (R)</p>
          </div>
          <div>
            <p className="text-lg font-bold text-foreground">{(winRate * 100).toFixed(1)}%</p>
            <p className="text-xs text-muted-foreground">Win rate</p>
          </div>
          <div>
            <p className="text-lg font-bold text-foreground">—</p>
            <p className="text-xs text-muted-foreground">Avg win / loss</p>
          </div>
          <div>
            <p className="text-lg font-bold text-foreground">{tradeCount}</p>
            <p className="text-xs text-muted-foreground">Trades</p>
          </div>
        </div>
      </div>
    </div>
  )
}
