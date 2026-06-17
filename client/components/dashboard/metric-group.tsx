'use client'

import React from 'react'
import { MetricCard } from './metric-card'

interface MetricGroupProps {
  title: string
  metrics: Array<{
    value: string | number
    label: string
    sub?: string
    hint?: string
    tone?: 'pos' | 'neg' | 'neutral'
    size?: 'sm' | 'md'
  }>
}

export function MetricGroup({ title, metrics }: MetricGroupProps) {
  return (
    <div className="mb-8">
      <div className="flex items-center gap-3 mb-4 pb-3 border-b border-border">
        <h3 className="text-xs font-bold uppercase tracking-widest text-muted-foreground">{title}</h3>
        <div className="flex-1 h-px bg-border"></div>
      </div>
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
        {metrics.map((metric, idx) => (
          <MetricCard
            key={idx}
            value={metric.value}
            label={metric.label}
            sub={metric.sub}
            hint={metric.hint}
            tone={metric.tone}
            size={metric.size}
          />
        ))}
      </div>
    </div>
  )
}
