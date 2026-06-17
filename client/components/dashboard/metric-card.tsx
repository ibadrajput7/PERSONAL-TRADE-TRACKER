'use client'

import React from 'react'

interface MetricCardProps {
  value: string | number
  label: string
  sub?: string
  hint?: string
  tone?: 'pos' | 'neg' | 'neutral'
  size?: 'sm' | 'md'
}

export function MetricCard({
  value,
  label,
  sub,
  hint,
  tone = 'neutral',
  size = 'md'
}: MetricCardProps) {
  const getToneColor = () => {
    if (tone === 'pos') return 'text-green-600'
    if (tone === 'neg') return 'text-red-600'
    return 'text-foreground'
  }

  const sizeClasses = size === 'sm' ? 'p-3' : 'p-4'

  return (
    <div className={`${sizeClasses} border border-border rounded-lg bg-card`}>
      <p className="text-xs text-muted-foreground font-medium mb-1">{label}</p>
      <p className={`font-bold text-2xl ${getToneColor()}`}>{value}</p>
      {sub && <p className="text-xs text-muted-foreground mt-1">{sub}</p>}
      {hint && <p className="text-xs text-muted-foreground mt-1 opacity-75">{hint}</p>}
    </div>
  )
}
