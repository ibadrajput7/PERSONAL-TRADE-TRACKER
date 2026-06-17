'use client'

import { useMemo, useState } from 'react'
import { Shield } from 'lucide-react'
import { PageTabs } from '@/components/shared/page-tabs'
import { useTrades } from '@/hooks/use-trades'
import type { DciHistoryEntry, DiscStreakDay } from '@/lib/types'
import { countViolations, todayKey } from '@/lib/trade-math'

const tabs = [
  { id: 'rules', label: '📋 My Rules' },
  { id: 'checkin', label: '✅ Daily Check-in' },
  { id: 'risk', label: '🛡️ Risk Limits' },
  { id: 'streak', label: '🔥 Discipline Streak' },
  { id: 'commitment', label: '✍️ Commitment' },
]

const defaultRules = [
  'Never risk more than your max % per trade.',
  'Only trade A+ setups.',
  'Never move a stop loss against the trade.',
  'No trading during the first 15 minutes of London/NY open.',
  'Stop trading after 2 losses in one day.',
  'Log every trade immediately after close.',
  'Never trade when emotionally compromised.',
  'Minimum 1:2 R:R required for any trade.',
  'Trust the analysis — no staring at the screen.',
  'Review your playbook before every session.',
]

const dciItems = [
  'I have reviewed my playbook and know my setups',
  'I have checked the economic calendar for today',
  'I am not in a revenge or FOMO mindset',
  'I know my max loss limit for today and accept it',
  'I am well rested and not trading on poor sleep',
  'I am not under significant financial pressure today',
  'I am committed to only taking A+ setups today',
  'I will not move my stop loss on any trade today',
  'I have identified the key levels on my watchlist pairs',
  'I am trading to execute my process — not to make money',
]

const affirmations = [
  '"I am a rules-based trader. My edge plays out over hundreds of trades, not one."',
  '"I control my process. The market controls the outcome."',
  '"Patience is my edge. I wait for A+ setups."',
  '"A loss at my stop loss is risk management working perfectly."',
]

export default function DisciplinePage() {
  const [active, setActive] = useState('rules')
  const { trades } = useTrades()
  const violations = useMemo(() => trades.reduce((s, t) => s + countViolations(t), 0), [trades])

  const [customRules, setCustomRules] = useState<string[]>([])
  const [dciHistory, setDciHistory] = useState<DciHistoryEntry[]>([])
  const [discStreak, setDiscStreak] = useState<DiscStreakDay[]>([])
  const [commitment, setCommitment] = useState<{ text: string }>({
    text: 'I trade to execute my process with precision, not to make money. I accept that I cannot control outcomes — only my decisions. I will follow my rules on every trade.',
  })
  const [riskLimits, setRiskLimits] = useState({
    balance: 10000,
    perTrade: 1,
    daily: 2,
    weekly: 5,
    maxDay: 3,
    target: 200,
  })

  const [newRule, setNewRule] = useState('')
  const [dciChecked, setDciChecked] = useState<boolean[]>(Array(10).fill(false))
  const [affIdx, setAffIdx] = useState(0)
  const [ddPct, setDdPct] = useState(10)

  const dciScore = dciChecked.filter(Boolean).length
  const todayPnl = trades.filter((t) => t.date === todayKey()).reduce((s, t) => s + t.pnl, 0)
  const todayTrades = trades.filter((t) => t.date === todayKey()).length

  const riskDisplay = useMemo(() => {
    const bal = riskLimits.balance || 10000
    const perRisk = bal * ((riskLimits.perTrade || 1) / 100)
    const dailyLimit = bal * ((riskLimits.daily || 2) / 100)
    const weeklyLimit = bal * ((riskLimits.weekly || 5) / 100)
    return { perRisk, dailyLimit, weeklyLimit }
  }, [riskLimits])

  const recoveryNeed = ddPct > 0 && ddPct < 100 ? (100 / (100 - ddPct) - 1) * 100 : 0

  function addRule() {
    const t = newRule.trim()
    if (!t) return
    setCustomRules((prev) => [...prev, t])
    setNewRule('')
  }

  function saveCheckin() {
    setDciHistory((prev) => [{ date: todayKey(), score: dciScore }, ...prev].slice(0, 60))
  }

  function markStreak(status: DiscStreakDay['status']) {
    const key = todayKey()
    setDiscStreak((prev) => {
      const filtered = prev.filter((d) => d.date !== key)
      return [{ date: key, status }, ...filtered]
    })
  }

  return (
    <div className="min-h-screen bg-background text-foreground p-6">
      <div className="max-w-4xl mx-auto">
        <div className="flex items-center gap-2 mb-4">
          <Shield className="w-8 h-8 text-primary" />
          <h1 className="text-2xl font-bold">Discipline</h1>
        </div>
        <PageTabs tabs={tabs} active={active} onChange={setActive} />

        {active === 'rules' && (
          <div className="space-y-6">
            <div className="bg-card border border-border rounded-3xl p-6">
              {[...defaultRules, ...customRules].map((rule, i) => (
                <div key={i} className="flex gap-3 py-3 border-b border-border text-sm">
                  <span className="text-muted-foreground">{i + 1}.</span>
                  <span>{rule}</span>
                </div>
              ))}
              <div className="mt-4 flex gap-2">
                <input value={newRule} onChange={(e) => setNewRule(e.target.value)} placeholder="Add your own rule" className="flex-1 bg-input border border-border rounded-xl px-3 py-2 text-sm" />
                <button type="button" onClick={addRule} className="rounded-xl bg-primary px-4 py-2 text-sm text-background">Add rule</button>
              </div>
            </div>
            <div className="bg-card border border-border rounded-3xl p-6">
              <p className="text-sm text-muted-foreground">Rule violations from trade log: <strong>{violations}</strong></p>
            </div>
          </div>
        )}

        {active === 'checkin' && (
          <div className="bg-card border border-border rounded-3xl p-6">
            {dciItems.map((label, i) => (
              <label key={i} className="flex items-center justify-between py-3 border-b border-border cursor-pointer">
                <span className="text-sm pr-4">{label}</span>
                <input
                  type="checkbox"
                  checked={dciChecked[i]}
                  onChange={() => setDciChecked((prev) => prev.map((v, idx) => (idx === i ? !v : v)))}
                />
              </label>
            ))}
            <div className="mt-4 p-4 rounded-2xl bg-muted/20 flex items-center gap-4">
              <div className="text-2xl font-bold">{dciScore}/10</div>
              <p className="text-sm text-muted-foreground">Pre-session readiness</p>
            </div>
            <button type="button" onClick={saveCheckin} className="mt-4 rounded-2xl bg-primary px-4 py-2 text-sm text-background">Confirm check-in & start session</button>
            {dciHistory.length > 0 && (
              <p className="text-xs text-muted-foreground mt-4">Last check-in: {dciHistory[0].date} — {dciHistory[0].score}/10</p>
            )}
          </div>
        )}

        {active === 'risk' && (
          <div className="space-y-6">
            <div className="bg-card border border-border rounded-3xl p-6 grid gap-4 md:grid-cols-2">
              {[
                { k: 'balance', l: 'Account balance ($)' },
                { k: 'perTrade', l: 'Max risk per trade (%)' },
                { k: 'daily', l: 'Max daily loss (%)' },
                { k: 'weekly', l: 'Max weekly loss (%)' },
                { k: 'maxDay', l: 'Max trades per day' },
                { k: 'target', l: 'Daily profit target ($)' },
              ].map((f) => (
                <div key={f.k}>
                  <label className="text-xs text-muted-foreground">{f.l}</label>
                  <input
                    type="number"
                    value={riskLimits[f.k as keyof typeof riskLimits]}
                    onChange={(e) =>
                      setRiskLimits((prev) => ({ ...prev, [f.k]: parseFloat(e.target.value) || 0 }))
                    }
                    className="w-full mt-1 bg-input border border-border rounded-xl px-3 py-2 text-sm"
                  />
                </div>
              ))}
            </div>
            <div className="bg-card border border-border rounded-3xl p-6 text-sm space-y-2">
              <p>Max $ risk per trade: <strong>${riskDisplay.perRisk.toFixed(0)}</strong></p>
              <p>Daily loss limit: <strong>-${riskDisplay.dailyLimit.toFixed(0)}</strong></p>
              <p>Weekly loss limit: <strong>-${riskDisplay.weeklyLimit.toFixed(0)}</strong></p>
              <p>Trades today: <strong>{todayTrades} / {riskLimits.maxDay}</strong></p>
              <p>Today P&L vs target: <strong>${todayPnl.toFixed(0)} / ${riskLimits.target}</strong></p>
            </div>
            <div className="bg-card border border-border rounded-3xl p-6">
              <label className="text-xs">Drawdown (%)</label>
              <input type="number" value={ddPct} onChange={(e) => setDdPct(parseFloat(e.target.value) || 0)} className="w-full mt-1 bg-input border border-border rounded-xl px-3 py-2 text-sm" />
              <p className="text-3xl font-bold text-[var(--loss)] mt-4 text-center">{recoveryNeed.toFixed(1)}%</p>
              <p className="text-xs text-center text-muted-foreground">gain required to recover</p>
            </div>
          </div>
        )}

        {active === 'streak' && (
          <div className="bg-card border border-border rounded-3xl p-6">
            <p className="text-sm text-muted-foreground mb-4">Mark each day as disciplined, violated, or no session.</p>
            <div className="flex flex-wrap gap-2 mb-4">
              {discStreak.slice(0, 35).map((d) => (
                <div
                  key={d.date}
                  title={d.date}
                  className={`w-4 h-4 rounded ${
                    d.status === 'done' ? 'bg-[var(--profit)]' : d.status === 'miss' ? 'bg-[var(--loss)]' : 'bg-muted'
                  }`}
                />
              ))}
            </div>
            <div className="flex gap-2 flex-wrap">
              <button type="button" onClick={() => markStreak('done')} className="rounded-xl bg-primary px-3 py-2 text-xs text-background">Disciplined today</button>
              <button type="button" onClick={() => markStreak('miss')} className="rounded-xl border border-destructive px-3 py-2 text-xs text-destructive">Rule violated</button>
              <button type="button" onClick={() => markStreak('skip')} className="rounded-xl border border-border px-3 py-2 text-xs">No session</button>
            </div>
          </div>
        )}

        {active === 'commitment' && (
          <div className="space-y-6">
            <div className="bg-card border border-border rounded-3xl p-6">
              <p className="text-sm font-semibold mb-2">Trading contract</p>
              <p className="text-sm text-muted-foreground whitespace-pre-line">{commitment.text}</p>
              <textarea
                className="w-full mt-4 bg-input border border-border rounded-xl p-3 text-sm min-h-[100px]"
                value={commitment.text}
                onChange={(e) => setCommitment({ text: e.target.value })}
              />
              <button type="button" onClick={() => setCommitment({ text: commitment.text })} className="mt-2 rounded-xl bg-primary px-4 py-2 text-sm text-background">Save commitment</button>
            </div>
            <div className="bg-card border border-border rounded-3xl p-6">
              <p className="text-sm italic">{affirmations[affIdx]}</p>
              <button type="button" onClick={() => setAffIdx((i) => (i + 1) % affirmations.length)} className="mt-3 text-xs text-primary">Next affirmation ↻</button>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
