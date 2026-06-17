'use client'

import React, { useState } from 'react'
import { Card } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { CheckCircle2 } from 'lucide-react'

interface SessionPlannerProps {
  accountId: string
}

export function SessionPlanner({ accountId }: SessionPlannerProps) {
  const [bias, setBias] = useState('')
  const [levels, setLevels] = useState('')
  const [narrative, setNarrative] = useState('')
  const [isSaved, setIsSaved] = useState(false)

  const handleSave = () => {
    // Save to localStorage for now
    const planData = { bias, levels, narrative, date: new Date().toISOString().split('T')[0] }
    localStorage.setItem(`session_plan_${accountId}_${new Date().toISOString().split('T')[0]}`, JSON.stringify(planData))
    setIsSaved(true)
    setTimeout(() => setIsSaved(false), 2000)
  }

  return (
    <Card className="p-6 mb-6 border-l-4 border-l-blue-500">
      <div className="flex justify-between items-start mb-4">
        <div className="flex items-center gap-3">
          <div className="w-2 h-2 bg-blue-500 rounded-full"></div>
          <h3 className="text-sm font-bold uppercase tracking-wide text-muted-foreground">Today's session plan</h3>
        </div>
        {isSaved && (
          <div className="flex items-center gap-1 text-xs font-medium text-green-600">
            <CheckCircle2 className="w-4 h-4" />
            Saved
          </div>
        )}
      </div>

      <div className="space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div>
            <label className="text-xs font-medium text-muted-foreground mb-1 block">Daily bias</label>
            <select
              value={bias}
              onChange={(e) => setBias(e.target.value)}
              className="w-full px-3 py-2 border border-border rounded-md bg-background text-sm"
            >
              <option value="">— not set —</option>
              <option value="Bullish">Bullish</option>
              <option value="Bearish">Bearish</option>
              <option value="Neutral / range">Neutral / range</option>
            </select>
          </div>

          <div className="md:col-span-2">
            <label className="text-xs font-medium text-muted-foreground mb-1 block">Key levels</label>
            <Input
              value={levels}
              onChange={(e) => setLevels(e.target.value)}
              placeholder="e.g. London high 1.0920 · PDL 1.0845 · daily pivot 1.0888"
              className="text-sm"
            />
          </div>
        </div>

        <div>
          <label className="text-xs font-medium text-muted-foreground mb-1 block">Session narrative — the one scenario you're trading</label>
          <Input
            value={narrative}
            onChange={(e) => setNarrative(e.target.value)}
            placeholder="e.g. Long above London high after a liquidity sweep of Asia low"
            className="text-sm"
          />
        </div>

        <Button
          onClick={handleSave}
          variant="outline"
          size="sm"
          className="border-blue-500 text-blue-600 hover:bg-blue-50 dark:hover:bg-blue-950"
        >
          Save plan
        </Button>
      </div>
    </Card>
  )
}
