'use client'

import { useCallback, useState } from 'react'
import type { Trade } from '@/lib/types'
import { enrichTrade } from '@/lib/trade-math'

export function useTrades() {
  const [trades, setTrades] = useState<Trade[]>([])

  const addTrade = useCallback(
    (draft: Trade, mustAdherence: number | null) => {
      const trade = enrichTrade(draft, mustAdherence)
      setTrades((prev) => [trade, ...prev])
      return trade
    },
    [setTrades]
  )

  const removeTrade = useCallback(
    (id: number) => {
      setTrades((prev) => prev.filter((t) => t.id !== id))
    },
    [setTrades]
  )

  return { trades, setTrades, addTrade, removeTrade }
}
