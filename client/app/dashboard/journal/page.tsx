'use client'

import { Plus, BookOpen } from 'lucide-react'

const journalEntries = [
  {
    id: 1,
    date: '2024-02-26',
    title: 'EURUSD Win - Strong Momentum Trade',
    mood: 'Confident',
    summary: 'Caught a perfect breakout on the 1H chart with strong volume confirmation. Followed my playbook exactly and took profits at first target.',
    trades: ['EURUSD'],
    lessons: 'Stick to the plan - patience pays off',
    pnl: 700,
  },
  {
    id: 2,
    date: '2024-02-25',
    title: 'GBPUSD Loss - Revenge Trading',
    mood: 'Frustrated',
    summary: 'Took a loss earlier and tried to make it back immediately. Traded against my bias level and got stopped out.',
    trades: ['GBPUSD'],
    lessons: 'Never revenge trade, wait for the next setup',
    pnl: -420,
  },
  {
    id: 3,
    date: '2024-02-24',
    title: 'USDJPY - Perfect Risk Management',
    mood: 'Focused',
    summary: 'Set my stop loss before entry, moved to breakeven after first profit target. Let winners run and exited on confirmation.',
    trades: ['USDJPY'],
    lessons: 'Good risk management made this trade smooth',
    pnl: 1050,
  },
]

export default function JournalPage() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-background via-background to-card p-6">
      <div className="max-w-4xl mx-auto">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-3xl font-bold text-foreground neon-glow-primary flex items-center gap-2">
              <BookOpen className="w-8 h-8" />
              Trading Journal
            </h1>
            <p className="text-muted-foreground mt-1">Reflect on your trading decisions and lessons learned</p>
          </div>
          <button className="flex items-center gap-2 px-4 py-2 rounded-lg bg-accent/20 text-accent hover:bg-accent/30 font-semibold transition-all">
            <Plus className="w-4 h-4" />
            New Entry
          </button>
        </div>

        <div className="space-y-4">
          {journalEntries.map(entry => (
            <div key={entry.id} className="card-dark p-6 neon-border-accent hover:border-accent transition-all cursor-pointer">
              <div className="flex items-start justify-between mb-4">
                <div>
                  <h3 className="text-lg font-bold text-foreground">{entry.title}</h3>
                  <p className="text-xs text-muted-foreground mt-1">{entry.date}</p>
                </div>
                <div className="text-right">
                  <p className={`text-2xl font-bold ${entry.pnl > 0 ? 'text-primary neon-glow-primary' : 'text-destructive'}`}>
                    ${entry.pnl}
                  </p>
                  <span className={`text-xs font-semibold px-2 py-1 rounded-full mt-1 inline-block ${
                    entry.mood === 'Confident' ? 'bg-primary/20 text-primary' :
                    entry.mood === 'Frustrated' ? 'bg-destructive/20 text-destructive' :
                    'bg-accent/20 text-accent'
                  }`}>
                    {entry.mood}
                  </span>
                </div>
              </div>

              <p className="text-sm text-muted-foreground mb-4">{entry.summary}</p>

              <div className="grid grid-cols-2 gap-4 pt-4 border-t border-border/50">
                <div>
                  <p className="text-xs font-semibold uppercase text-muted-foreground mb-2">Trades</p>
                  <div className="flex gap-2">
                    {entry.trades.map(trade => (
                      <span key={trade} className="px-2 py-1 rounded text-xs bg-accent/20 text-accent">{trade}</span>
                    ))}
                  </div>
                </div>
                <div>
                  <p className="text-xs font-semibold uppercase text-muted-foreground mb-2">Key Lesson</p>
                  <p className="text-sm text-foreground italic">{entry.lessons}</p>
                </div>
              </div>

              <button className="w-full mt-4 px-3 py-2 rounded-lg bg-accent/10 text-accent hover:bg-accent/20 font-semibold text-sm transition-colors">
                View Details
              </button>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
