'use client'

import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import type { Trade } from '@/lib/types'
import { fmtP, rTxt } from '@/lib/trade-math'

type TradeDetailDialogProps = {
  trade: Trade | null
  onClose: () => void
}

export function TradeDetailDialog({ trade, onClose }: TradeDetailDialogProps) {
  return (
    <Dialog open={Boolean(trade)} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="max-w-2xl max-h-[85vh] overflow-y-auto">
        {trade && (
          <>
            <DialogHeader>
              <DialogTitle>
                {trade.pair} · {trade.direction} · {trade.date}
              </DialogTitle>
            </DialogHeader>
            <div className="space-y-4 text-sm">
              <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                <Stat label="P&L" value={fmtP(trade.pnl)} tone={trade.pnl >= 0 ? 'pos' : 'neg'} />
                <Stat label="R" value={trade.r != null ? rTxt(trade.r) : '—'} />
                <Stat label="Outcome" value={trade.outcome} />
                <Stat label="Rating" value={'★'.repeat(trade.rating || 0) || '—'} />
              </div>
              {(trade.thesis || trade.notes || trade.lesson) && (
                <section>
                  <h4 className="text-xs font-bold uppercase text-muted-foreground mb-2">Review</h4>
                  {trade.thesis && <p className="text-muted-foreground mb-2"><strong>Thesis:</strong> {trade.thesis}</p>}
                  {trade.notes && <p className="text-muted-foreground mb-2"><strong>Notes:</strong> {trade.notes}</p>}
                  {trade.lesson && <p className="text-foreground"><strong>Lesson:</strong> {trade.lesson}</p>}
                </section>
              )}
              <section>
                <h4 className="text-xs font-bold uppercase text-muted-foreground mb-2">Context</h4>
                <div className="flex flex-wrap gap-2">
                  {[trade.session, trade.strategy, trade.timeframe, trade.mood, trade.tradeGrade, trade.tradeSource, trade.mgmtStyle]
                    .filter(Boolean)
                    .map((tag) => (
                      <span key={String(tag)} className="px-2 py-0.5 rounded text-xs bg-muted/30 border border-border">
                        {tag}
                      </span>
                    ))}
                </div>
              </section>
              {(trade.tags?.length ?? 0) > 0 && (
                <section>
                  <h4 className="text-xs font-bold uppercase text-muted-foreground mb-2">Tags</h4>
                  <div className="flex flex-wrap gap-2">
                    {trade.tags.map((tag) => (
                      <span key={tag} className="px-2 py-0.5 rounded text-xs bg-primary/10 text-primary border border-primary/20">
                        {tag}
                      </span>
                    ))}
                  </div>
                </section>
              )}
            </div>
          </>
        )}
      </DialogContent>
    </Dialog>
  )
}

function Stat({ label, value, tone }: { label: string; value: string; tone?: 'pos' | 'neg' }) {
  return (
    <div className="bg-muted/20 rounded-xl p-3 border border-border">
      <div className="text-[10px] uppercase tracking-wider text-muted-foreground mb-1">{label}</div>
      <div className={`font-semibold tnum ${tone === 'pos' ? 'text-[var(--profit)]' : tone === 'neg' ? 'text-[var(--loss)]' : ''}`}>
        {value}
      </div>
    </div>
  )
}
