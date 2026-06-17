'use client'

import { useState, useMemo } from 'react'

const FOREX_PAIRS = [
  { label: 'EUR/USD', value: 'EUR/USD', type: 'forex', pipPos: 4 },
  { label: 'GBP/USD', value: 'GBP/USD', type: 'forex', pipPos: 4 },
  { label: 'AUD/USD', value: 'AUD/USD', type: 'forex', pipPos: 4 },
  { label: 'NZD/USD', value: 'NZD/USD', type: 'forex', pipPos: 4 },
  { label: 'USD/CAD', value: 'USD/CAD', type: 'forex', pipPos: 4 },
  { label: 'USD/CHF', value: 'USD/CHF', type: 'forex', pipPos: 4 },
  { label: 'EUR/GBP', value: 'EUR/GBP', type: 'forex', pipPos: 4 },
  { label: 'EUR/JPY', value: 'EUR/JPY', type: 'jpy', pipPos: 2 },
  { label: 'GBP/JPY', value: 'GBP/JPY', type: 'jpy', pipPos: 2 },
  { label: 'USD/JPY', value: 'USD/JPY', type: 'jpy', pipPos: 2 },
  { label: 'AUD/JPY', value: 'AUD/JPY', type: 'jpy', pipPos: 2 },
  { label: 'XAU/USD', value: 'XAU/USD', type: 'gold', pipPos: 1 },
  { label: 'XAG/USD', value: 'XAG/USD', type: 'silver', pipPos: 3 },
  { label: 'US30', value: 'US30', type: 'index', pipPos: 0 },
  { label: 'NAS100', value: 'NAS100', type: 'index', pipPos: 0 },
  { label: 'SPX500', value: 'SPX500', type: 'index', pipPos: 0 },
  { label: 'GER40', value: 'GER40', type: 'index', pipPos: 0 },
  { label: 'UK100', value: 'UK100', type: 'index', pipPos: 0 },
  { label: 'BTCUSD', value: 'BTCUSD', type: 'crypto', pipPos: 0 },
  { label: 'ETHUSD', value: 'ETHUSD', type: 'crypto', pipPos: 2 },
]

const ACCOUNT_CURRENCIES = ['USD', 'EUR', 'GBP', 'JPY', 'CAD', 'CHF', 'AUD', 'NZD']

const PIP_VALUE_DEFAULTS: Record<string, number> = {
  forex: 10, jpy: 9.09, gold: 10, silver: 50, index: 1, crypto: 1,
}

// Get quote currency from pair (e.g., "USD" from "EUR/USD")
function getQuoteCurrency(pair: string): string {
  return pair.split('/')[1] || 'USD'
}

// Determine pip value based on pair and account currency
// For simplicity, using standard lot = 100,000 units
function calculatePipValue(pair: string, accountCurrency: string, pairType: string): number {
  const quoteCurrency = getQuoteCurrency(pair)
  
  // If account currency equals quote currency, use default
  if (accountCurrency === quoteCurrency) {
    return PIP_VALUE_DEFAULTS[pairType] ?? 10
  }

  // For simplified calculation, assume exchange rates (user can override)
  // In a real app, you'd fetch live rates
  const exchangeRates: Record<string, number> = {
    'EURUSD': 1.08, 'GBPUSD': 1.27, 'AUDUSD': 0.66, 'NZDUSD': 0.60,
    'USDCAD': 1.36, 'USDCHF': 0.88, 'USDJPY': 150, 'EURUSD': 1.08,
  }

  // Simplified: for non-base pairs, adjust pip value
  // Full implementation would fetch real-time rates
  return PIP_VALUE_DEFAULTS[pairType] ?? 10
}

export default function PositionSizeCalculatorPage() {
  const [pair, setPair] = useState('EUR/USD')
  const [accountCurrency, setAccountCurrency] = useState('USD')
  const [accountSize, setAccountSize] = useState('10000')
  const [riskRatio, setRiskRatio] = useState('1')
  const [slPips, setSlPips] = useState('50')
  const [pipValue, setPipValue] = useState('10')
  const [customPipValue, setCustomPipValue] = useState(false)

  const selectedPair = FOREX_PAIRS.find(p => p.value === pair) || FOREX_PAIRS[0]

  const accountSizeNum = parseFloat(accountSize) || 0
  const riskRatioNum = parseFloat(riskRatio) || 0
  const slPipsNum = parseFloat(slPips) || 0
  const pipValueNum = parseFloat(pipValue) || 0

  const hasValidInputs = accountSizeNum > 0 && riskRatioNum > 0 && slPipsNum > 0 && pipValueNum > 0

  // Calculate position size
  const riskAmount = useMemo(() => {
    return accountSizeNum * (riskRatioNum / 100)
  }, [accountSizeNum, riskRatioNum])

  const positionSizeLots = useMemo(() => {
    if (slPipsNum <= 0 || pipValueNum <= 0) return 0
    return riskAmount / (slPipsNum * pipValueNum)
  }, [riskAmount, slPipsNum, pipValueNum])

  const positionSizeUnits = useMemo(() => {
    return positionSizeLots * 100000 // Standard lot = 100,000 units
  }, [positionSizeLots])

  const lossDollar = useMemo(() => {
    return slPipsNum * pipValueNum * positionSizeLots
  }, [slPipsNum, pipValueNum, positionSizeLots])

  // Handle pair change and update pip value
  function handlePairChange(val: string) {
    setPair(val)
    if (!customPipValue) {
      const p = FOREX_PAIRS.find(x => x.value === val)
      if (p) {
        setPipValue(String(PIP_VALUE_DEFAULTS[p.type] ?? 10))
      }
    }
  }

  // Handle account currency change
  function handleAccountCurrencyChange(val: string) {
    setAccountCurrency(val)
    // Could update pip value based on currency conversion
  }

  // Risk percentage color indicator
  function getRiskColor(): string {
    if (riskRatioNum <= 0) return 'var(--color-text-secondary)'
    if (riskRatioNum <= 1) return '#1D9E75'
    if (riskRatioNum <= 2) return '#BA7517'
    return '#E24B4A'
  }

  function getRiskLabel(): string {
    if (riskRatioNum <= 0) return 'No risk'
    if (riskRatioNum <= 1) return 'Conservative'
    if (riskRatioNum <= 2) return 'Moderate'
    return 'Aggressive'
  }

  return (
    <div className="min-h-screen bg-background text-foreground p-4 md:p-6">
      <div className="max-w-5xl mx-auto space-y-6">
        {/* ── Header ── */}
        <div className="bg-card border border-border rounded-2xl p-5">
          <div className="flex flex-col gap-1">
            <h1 className="text-2xl font-bold">Position Size Calculator</h1>
            <p className="text-sm text-muted-foreground">
              Calculate optimal lot size and position based on your account size, risk tolerance, and stop-loss level.
            </p>
          </div>
        </div>

        {/* ── Inputs Section ── */}
        <div className="bg-card border border-border rounded-2xl p-5">
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {/* Pair Selection */}
            <div>
              <label className="text-xs uppercase tracking-wide text-muted-foreground mb-1.5 block font-medium">
                Currency Pair
              </label>
              <select
                value={pair}
                onChange={(e) => handlePairChange(e.target.value)}
                className="w-full bg-input border border-border rounded-xl px-3 py-2.5 text-sm focus:border-primary focus:outline-none"
              >
                <optgroup label="Forex Majors">
                  {FOREX_PAIRS.filter((p) => p.type === 'forex').map((p) => (
                    <option key={p.value} value={p.value}>
                      {p.label}
                    </option>
                  ))}
                </optgroup>
                <optgroup label="JPY Pairs">
                  {FOREX_PAIRS.filter((p) => p.type === 'jpy').map((p) => (
                    <option key={p.value} value={p.value}>
                      {p.label}
                    </option>
                  ))}
                </optgroup>
                <optgroup label="Metals">
                  {FOREX_PAIRS.filter((p) => p.type === 'gold' || p.type === 'silver').map((p) => (
                    <option key={p.value} value={p.value}>
                      {p.label}
                    </option>
                  ))}
                </optgroup>
                <optgroup label="Indices">
                  {FOREX_PAIRS.filter((p) => p.type === 'index').map((p) => (
                    <option key={p.value} value={p.value}>
                      {p.label}
                    </option>
                  ))}
                </optgroup>
                <optgroup label="Crypto">
                  {FOREX_PAIRS.filter((p) => p.type === 'crypto').map((p) => (
                    <option key={p.value} value={p.value}>
                      {p.label}
                    </option>
                  ))}
                </optgroup>
              </select>
            </div>

            {/* Account Currency */}
            <div>
              <label className="text-xs uppercase tracking-wide text-muted-foreground mb-1.5 block font-medium">
                Account Currency
              </label>
              <select
                value={accountCurrency}
                onChange={(e) => handleAccountCurrencyChange(e.target.value)}
                className="w-full bg-input border border-border rounded-xl px-3 py-2.5 text-sm focus:border-primary focus:outline-none"
              >
                {ACCOUNT_CURRENCIES.map((curr) => (
                  <option key={curr} value={curr}>
                    {curr}
                  </option>
                ))}
              </select>
            </div>

            {/* Account Size */}
            <div>
              <label className="text-xs uppercase tracking-wide text-muted-foreground mb-1.5 block font-medium">
                Account Size ({accountCurrency})
              </label>
              <input
                type="number"
                value={accountSize}
                onChange={(e) => setAccountSize(e.target.value)}
                placeholder="10000"
                className="w-full bg-input border border-border rounded-xl px-3 py-2.5 text-sm focus:border-primary focus:outline-none"
              />
            </div>

            {/* Risk Ratio */}
            <div>
              <label className="text-xs uppercase tracking-wide text-muted-foreground mb-1.5 block font-medium">
                Risk Ratio (%)
              </label>
              <input
                type="number"
                value={riskRatio}
                onChange={(e) => setRiskRatio(e.target.value)}
                step="0.1"
                min="0.1"
                max="10"
                placeholder="1"
                className="w-full bg-input border border-border rounded-xl px-3 py-2.5 text-sm focus:border-primary focus:outline-none"
              />
            </div>

            {/* Stop Loss in Pips */}
            <div>
              <label className="text-xs uppercase tracking-wide text-muted-foreground mb-1.5 block font-medium">
                Stop Loss (pips)
              </label>
              <input
                type="number"
                value={slPips}
                onChange={(e) => setSlPips(e.target.value)}
                step="1"
                min="1"
                placeholder="50"
                className="w-full bg-input border border-border rounded-xl px-3 py-2.5 text-sm focus:border-primary focus:outline-none"
              />
            </div>

            {/* Pip Value */}
            <div>
              <label className="text-xs uppercase tracking-wide text-muted-foreground mb-1.5 block font-medium">
                Pip Value / Std Lot ({accountCurrency})
              </label>
              <div className="flex gap-2">
                <input
                  type="number"
                  value={pipValue}
                  onChange={(e) => {
                    setPipValue(e.target.value)
                    setCustomPipValue(true)
                  }}
                  step="0.01"
                  placeholder="10"
                  className="flex-1 bg-input border border-border rounded-xl px-3 py-2.5 text-sm focus:border-primary focus:outline-none"
                />
                <button
                  onClick={() => {
                    const p = FOREX_PAIRS.find(x => x.value === pair)
                    if (p) {
                      setPipValue(String(PIP_VALUE_DEFAULTS[p.type] ?? 10))
                      setCustomPipValue(false)
                    }
                  }}
                  className="px-3 py-2.5 text-xs font-medium bg-muted border border-border rounded-xl hover:bg-muted/80 transition-colors"
                  title="Reset to default pip value for this pair"
                >
                  Reset
                </button>
              </div>
            </div>
          </div>

          {/* Info messages */}
          {accountSizeNum > 0 && riskRatioNum > 0 && (
            <div className="mt-4 flex flex-wrap gap-2 text-xs">
              <div className="px-3 py-2 rounded-lg bg-muted/50">
                <span className="text-muted-foreground">Capital at risk: </span>
                <strong className="text-foreground">${riskAmount.toFixed(2)}</strong>
              </div>
              {riskRatioNum > 2 && (
                <div className="px-3 py-2 rounded-lg" style={{ background: '#FAEEDA', color: '#633806' }}>
                  <span>⚠ Risk above 2% per trade is considered aggressive for professional accounts.</span>
                </div>
              )}
              {riskRatioNum > 5 && (
                <div className="px-3 py-2 rounded-lg" style={{ background: '#FCEBEB', color: '#791F1F' }}>
                  <span>⚠⚠ Risk above 5% is extremely dangerous.</span>
                </div>
              )}
            </div>
          )}
        </div>

        {/* ── Results Section ── */}
        {hasValidInputs && (
          <div className="bg-card border border-border rounded-2xl p-5">
            <h2 className="text-lg font-semibold mb-5">Results</h2>

            {/* Main Results Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
              {/* Trade Size (Lots) */}
              <div className="bg-muted/30 rounded-xl p-4 border border-border/50">
                <div className="text-xs uppercase tracking-wide text-muted-foreground mb-2 font-medium">
                  Trade Size
                </div>
                <div className="text-3xl font-bold tabular-nums mb-1">
                  {positionSizeLots.toFixed(2)}
                </div>
                <div className="text-xs text-muted-foreground">lots</div>
              </div>

              {/* Trade Size (Units) */}
              <div className="bg-muted/30 rounded-xl p-4 border border-border/50">
                <div className="text-xs uppercase tracking-wide text-muted-foreground mb-2 font-medium">
                  Trade Size
                </div>
                <div className="text-3xl font-bold tabular-nums mb-1">
                  {positionSizeUnits.toFixed(0)}
                </div>
                <div className="text-xs text-muted-foreground">units</div>
              </div>

              {/* Money at Risk */}
              <div className="bg-muted/30 rounded-xl p-4 border border-border/50">
                <div className="text-xs uppercase tracking-wide text-muted-foreground mb-2 font-medium">
                  Money at Risk
                </div>
                <div className="text-3xl font-bold tabular-nums text-red-500 mb-1">
                  ${lossDollar.toFixed(2)}
                </div>
                <div className="text-xs text-muted-foreground">if SL hits</div>
              </div>

              {/* Risk Level */}
              <div className="bg-muted/30 rounded-xl p-4 border border-border/50">
                <div className="text-xs uppercase tracking-wide text-muted-foreground mb-2 font-medium">
                  Risk Level
                </div>
                <div className="text-2xl font-bold mb-1" style={{ color: getRiskColor() }}>
                  {riskRatioNum.toFixed(1)}%
                </div>
                <div className="text-xs font-medium" style={{ color: getRiskColor() }}>
                  {getRiskLabel()}
                </div>
              </div>
            </div>

            {/* Detailed Breakdown */}
            <div className="border-t border-border pt-6">
              <h3 className="text-sm font-semibold mb-4">Calculation Breakdown</h3>
              <div className="space-y-3 text-sm">
                <div className="flex justify-between items-center py-2 border-b border-border/30">
                  <span className="text-muted-foreground">Account Size</span>
                  <span className="font-medium tabular-nums">${accountSizeNum.toFixed(2)} {accountCurrency}</span>
                </div>
                <div className="flex justify-between items-center py-2 border-b border-border/30">
                  <span className="text-muted-foreground">Risk Percentage</span>
                  <span className="font-medium tabular-nums">{riskRatioNum.toFixed(2)}%</span>
                </div>
                <div className="flex justify-between items-center py-2 border-b border-border/30">
                  <span className="text-muted-foreground">Amount at Risk</span>
                  <span className="font-medium tabular-nums">${riskAmount.toFixed(2)}</span>
                </div>
                <div className="flex justify-between items-center py-2 border-b border-border/30">
                  <span className="text-muted-foreground">Stop Loss (Pips)</span>
                  <span className="font-medium tabular-nums">{slPipsNum.toFixed(1)}</span>
                </div>
                <div className="flex justify-between items-center py-2 border-b border-border/30">
                  <span className="text-muted-foreground">Pip Value</span>
                  <span className="font-medium tabular-nums">${pipValueNum.toFixed(2)}</span>
                </div>
                <div className="flex justify-between items-center py-2 bg-muted/30 px-3 rounded-lg">
                  <span className="text-muted-foreground font-medium">Lot Size = Risk ÷ (SL Pips × Pip Value)</span>
                  <span className="font-bold text-primary tabular-nums">{positionSizeLots.toFixed(4)}</span>
                </div>
              </div>
            </div>

            {/* Formula Explanation */}
            <div className="mt-6 p-4 rounded-xl bg-blue-50 dark:bg-blue-950/20 border border-blue-200 dark:border-blue-900">
              <div className="text-xs font-semibold text-blue-900 dark:text-blue-100 mb-2">FORMULA</div>
              <div className="text-sm text-blue-800 dark:text-blue-200 font-mono">
                Position Size (Lots) = <br />
                (Account Size × Risk%) ÷ (Stop Loss Pips × Pip Value)
              </div>
            </div>
          </div>
        )}

        {/* ── Empty State ── */}
        {!hasValidInputs && (
          <div className="bg-card border border-border rounded-2xl p-10 text-center">
            <div className="text-muted-foreground mb-2">
              <span className="text-4xl">📊</span>
            </div>
            <h3 className="font-semibold mb-1">Enter your trading parameters</h3>
            <p className="text-sm text-muted-foreground">
              Fill in all fields above to calculate your optimal position size.
            </p>
          </div>
        )}

        {/* ── Tips Section ── */}
        <div className="bg-card border border-border rounded-2xl p-5">
          <h3 className="font-semibold mb-3">💡 Tips & Best Practices</h3>
          <ul className="space-y-2 text-sm text-muted-foreground">
            <li className="flex gap-2">
              <span>•</span>
              <span>
                <strong className="text-foreground">1% Risk Rule:</strong> Most professional traders risk 1% or less per trade to protect their capital.
              </span>
            </li>
            <li className="flex gap-2">
              <span>•</span>
              <span>
                <strong className="text-foreground">2% Rule:</strong> Some aggressive traders use up to 2%, but this increases drawdown risk significantly.
              </span>
            </li>
            <li className="flex gap-2">
              <span>•</span>
              <span>
                <strong className="text-foreground">Pip Value:</strong> For standard lots (100k units), pip value varies by pair and your account currency.
              </span>
            </li>
            <li className="flex gap-2">
              <span>•</span>
              <span>
                <strong className="text-foreground">Stop Loss Placement:</strong> Always place your stop loss at a technically significant level, not just a fixed pip value.
              </span>
            </li>
            <li className="flex gap-2">
              <span>•</span>
              <span>
                <strong className="text-foreground">Leverage:</strong> Higher leverage amplifies both gains and losses. Be cautious with leverage above 10:1.
              </span>
            </li>
          </ul>
        </div>
      </div>
    </div>
  )
}
