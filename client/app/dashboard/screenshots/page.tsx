'use client'

import { Plus, Download, Trash2, Image } from 'lucide-react'

const screenshots = [
  {
    id: 1,
    tradeId: 'EURUSD #123',
    date: '2024-02-26',
    timeframe: '1H',
    type: 'Entry',
    tags: ['breakout', 'support'],
    notes: 'Clear breakout above resistance with volume confirmation',
  },
  {
    id: 2,
    tradeId: 'EURUSD #123',
    date: '2024-02-26',
    timeframe: '1H',
    type: 'Exit',
    tags: ['profit-taking'],
    notes: 'Reached first profit target, exited half position',
  },
  {
    id: 3,
    tradeId: 'USDJPY #456',
    date: '2024-02-24',
    timeframe: '4H',
    type: 'Entry',
    tags: ['reversal', 'support'],
    notes: 'Perfect bounce from daily support, clean setup',
  },
  {
    id: 4,
    tradeId: 'GBPUSD #789',
    date: '2024-02-25',
    timeframe: '1H',
    type: 'Loss',
    tags: ['failed-setup'],
    notes: 'Entry that didn\'t work out, stopped out quickly',
  },
]

export default function ScreenshotsPage() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-background via-background to-card p-6">
      <div className="max-w-6xl mx-auto">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-3xl font-bold text-foreground neon-glow-primary">Trade Screenshots</h1>
            <p className="text-muted-foreground mt-1">Collect and organize your chart screenshots</p>
          </div>
          <button className="flex items-center gap-2 px-4 py-2 rounded-lg bg-accent/20 text-accent hover:bg-accent/30 font-semibold transition-all">
            <Plus className="w-4 h-4" />
            Upload Screenshot
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-8">
          {screenshots.map(screenshot => (
            <div key={screenshot.id} className="card-dark overflow-hidden neon-border-accent hover:border-accent transition-all">
              <div className="w-full h-48 bg-gradient-to-br from-accent/20 to-primary/10 border-b border-border flex items-center justify-center">
                <Image className="w-12 h-12 text-accent/30" />
              </div>

              <div className="p-4">
                <div className="flex items-start justify-between mb-3">
                  <div>
                    <p className="font-bold text-foreground">{screenshot.tradeId}</p>
                    <p className="text-xs text-muted-foreground mt-1">{screenshot.date} • {screenshot.timeframe}</p>
                  </div>
                  <span className={`px-2 py-1 rounded text-xs font-bold ${
                    screenshot.type === 'Entry' ? 'bg-primary/20 text-primary' :
                    screenshot.type === 'Exit' ? 'bg-accent/20 text-accent' :
                    'bg-destructive/20 text-destructive'
                  }`}>
                    {screenshot.type}
                  </span>
                </div>

                <p className="text-sm text-muted-foreground mb-3">{screenshot.notes}</p>

                <div className="flex gap-2 flex-wrap mb-3">
                  {screenshot.tags.map(tag => (
                    <span key={tag} className="px-2 py-1 rounded-full text-xs bg-muted/20 text-muted-foreground">
                      {tag}
                    </span>
                  ))}
                </div>

                <div className="flex gap-2">
                  <button className="flex-1 px-2 py-2 rounded text-xs font-semibold bg-accent/10 text-accent hover:bg-accent/20 transition-colors flex items-center justify-center gap-1">
                    <Download className="w-3 h-3" />
                    Download
                  </button>
                  <button className="px-2 py-2 rounded text-xs text-destructive hover:bg-destructive/10 transition-colors">
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>

        <div className="card-dark p-6 neon-border-primary">
          <h3 className="text-lg font-bold text-foreground mb-4">Screenshot Tips</h3>
          <div className="space-y-2">
            {['Take screenshots of both entry and exit points', 'Include relevant indicators and confluence points', 'Tag screenshots to easily find similar setups later', 'Review screenshots regularly to spot patterns'].map((tip, idx) => (
              <div key={idx} className="flex gap-3">
                <span className="text-primary font-semibold">✓</span>
                <p className="text-foreground">{tip}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}
