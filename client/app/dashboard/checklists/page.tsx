'use client'

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Checkbox } from '@/components/ui/checkbox'
import { Badge } from '@/components/ui/badge'
import { Plus, Edit2, Trash2 } from 'lucide-react'
import { useState } from 'react'

const checklists = [
  {
    id: 1,
    name: 'Pre-Trading Checklist',
    description: 'Daily checklist before opening any trades',
    items: [
      { id: 1, text: 'Review news and economic calendar', checked: true },
      { id: 2, text: 'Check daily bias and macro trends', checked: true },
      { id: 3, text: 'Identify key support/resistance levels', checked: false },
      { id: 4, text: 'Set daily loss limit', checked: true },
      { id: 5, text: 'Review playbooks and setups', checked: false },
    ],
    priority: 'high',
  },
  {
    id: 2,
    name: 'Trade Entry Checklist',
    description: 'Verify setup before entering any position',
    items: [
      { id: 1, text: 'Confluence of at least 2 indicators', checked: true },
      { id: 2, text: 'Risk/Reward ratio > 1.5', checked: true },
      { id: 3, text: 'Set stop loss BEFORE entering', checked: true },
      { id: 4, text: 'Position size matches account risk', checked: false },
      { id: 5, text: 'Follow playbook rules exactly', checked: true },
      { id: 6, text: 'Emotional state is neutral', checked: false },
    ],
    priority: 'high',
  },
  {
    id: 3,
    name: 'Trade Management Checklist',
    description: 'Rules to follow during active trades',
    items: [
      { id: 1, text: 'Move to breakeven after first target', checked: true },
      { id: 2, text: 'Trail stop loss to protect profits', checked: false },
      { id: 3, text: 'Don\'t add to losing trades', checked: true },
      { id: 4, text: 'Take profits at predetermined targets', checked: true },
      { id: 5, text: 'Monitor position for reversal signals', checked: false },
    ],
    priority: 'medium',
  },
  {
    id: 4,
    name: 'Post-Trade Review',
    description: 'Review after closing each trade',
    items: [
      { id: 1, text: 'Log trade details in journal', checked: false },
      { id: 2, text: 'Take screenshot of entry/exit', checked: false },
      { id: 3, text: 'Analyze what went right/wrong', checked: false },
      { id: 4, text: 'Check against playbook rules', checked: false },
      { id: 5, text: 'Update statistics and metrics', checked: false },
    ],
    priority: 'medium',
  },
]

export default function ChecklistsPage() {
  const [expandedIds, setExpandedIds] = useState<number[]>([1])

  const toggleExpanded = (id: number) => {
    setExpandedIds((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    )
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-foreground">Checklists</h1>
          <p className="text-muted-foreground mt-2">Pre-trading and trade management checklists</p>
        </div>
        <Button className="gap-2">
          <Plus className="w-4 h-4" />
          New Checklist
        </Button>
      </div>

      {/* Checklists */}
      <div className="space-y-4">
        {checklists.map((checklist) => {
          const isExpanded = expandedIds.includes(checklist.id)
          const completedItems = checklist.items.filter((item) => item.checked).length
          const completionPercent = Math.round((completedItems / checklist.items.length) * 100)

          return (
            <Card
              key={checklist.id}
              className="bg-card hover:shadow-sm transition-shadow cursor-pointer"
              onClick={() => toggleExpanded(checklist.id)}
            >
              <CardHeader>
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <div className="flex items-center gap-3 mb-1">
                      <CardTitle>{checklist.name}</CardTitle>
                      <Badge
                        variant={checklist.priority === 'high' ? 'destructive' : 'secondary'}
                        className={checklist.priority === 'high' ? 'bg-red-600' : ''}
                      >
                        {checklist.priority}
                      </Badge>
                    </div>
                    <CardDescription>{checklist.description}</CardDescription>
                  </div>
                  <div className="text-right">
                    <div className="text-lg font-bold text-foreground">{completionPercent}%</div>
                    <p className="text-xs text-muted-foreground">
                      {completedItems}/{checklist.items.length}
                    </p>
                  </div>
                </div>

                {/* Progress bar */}
                <div className="mt-3 h-2 bg-secondary rounded-full overflow-hidden">
                  <div
                    className="h-full bg-primary transition-all"
                    style={{ width: `${completionPercent}%` }}
                  />
                </div>
              </CardHeader>

              {isExpanded && (
                <CardContent className="space-y-3 pt-0">
                  <div className="space-y-2">
                    {checklist.items.map((item) => (
                      <div key={item.id} className="flex items-center gap-3 p-2 rounded hover:bg-secondary">
                        <Checkbox
                          checked={item.checked}
                          onCheckedChange={() => {
                            // State management can be added here
                          }}
                          className="cursor-pointer"
                        />
                        <span
                          className={`flex-1 text-sm ${
                            item.checked ? 'line-through text-muted-foreground' : 'text-foreground'
                          }`}
                        >
                          {item.text}
                        </span>
                      </div>
                    ))}
                  </div>

                  <div className="flex gap-2 pt-2 border-t border-border">
                    <Button variant="outline" size="sm" className="flex-1 gap-2">
                      <Edit2 className="w-4 h-4" />
                      Edit
                    </Button>
                    <Button variant="ghost" size="sm" className="text-destructive hover:bg-destructive/10">
                      <Trash2 className="w-4 h-4" />
                    </Button>
                  </div>
                </CardContent>
              )}
            </Card>
          )
        })}
      </div>

      {/* Best practices */}
      <Card className="bg-card border-accent/50">
        <CardHeader>
          <CardTitle>Checklist Best Practices</CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          <div className="flex gap-3">
            <div className="text-primary font-semibold">1.</div>
            <p className="text-foreground">Use checklists for consistency - remove emotion from decisions</p>
          </div>
          <div className="flex gap-3">
            <div className="text-primary font-semibold">2.</div>
            <p className="text-foreground">Review checklists weekly and update based on performance data</p>
          </div>
          <div className="flex gap-3">
            <div className="text-primary font-semibold">3.</div>
            <p className="text-foreground">Keep checklists simple - focus on the most important items</p>
          </div>
          <div className="flex gap-3">
            <div className="text-primary font-semibold">4.</div>
            <p className="text-foreground">Print and keep physical copy at your trading desk</p>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
