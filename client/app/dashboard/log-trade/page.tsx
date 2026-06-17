'use client'

import React, { useState } from 'react'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'

/**
 * LOG TRADE UI - Complete prototype UI with all sections
 * No functionality - just UI/UX for backend integration later
 */

export default function LogTradePage() {
  const [phase, setPhase] = useState<1 | 2>(1)

  return (
    <div className="space-y-6">
      {/* Phase Switcher */}
      <div className="flex gap-4 mb-6">
        <button
          onClick={() => setPhase(1)}
          className={`flex-1 p-3 rounded-lg border-2 transition ${
            phase === 1 ? 'border-green-600 bg-green-50' : 'border-gray-200 bg-white'
          }`}
        >
          <div className="font-semibold text-sm">1. Before the trade</div>
          <div className="text-xs text-gray-500">Plan &amp; prepare</div>
        </button>
        <button
          onClick={() => setPhase(2)}
          className={`flex-1 p-3 rounded-lg border-2 transition ${
            phase === 2 ? 'border-purple-600 bg-purple-50' : 'border-gray-200 bg-white'
          }`}
        >
          <div className="font-semibold text-sm">2. After the trade</div>
          <div className="text-xs text-gray-500">Execute &amp; review</div>
        </button>
      </div>

      {/* Sticky Live Summary */}
      <div className="sticky top-0 z-10 grid grid-cols-4 gap-4 p-4 bg-white border border-gray-200 rounded-lg mb-4">
        <div className="text-center">
          <div className="text-xl font-bold text-gray-900">—</div>
          <div className="text-xs text-gray-500 uppercase">Planned R:R</div>
        </div>
        <div className="text-center">
          <div className="text-xl font-bold text-gray-900">—</div>
          <div className="text-xs text-gray-500 uppercase">$ at risk</div>
        </div>
        <div className="text-center">
          <div className="text-xl font-bold text-gray-900">—</div>
          <div className="text-xs text-gray-500 uppercase">Setup quality</div>
        </div>
        <div className="text-center">
          <div className="text-xl font-bold text-gray-900">—</div>
          <div className="text-xs text-gray-500 uppercase">Readiness</div>
        </div>
      </div>

      {/* PHASE 1: BEFORE THE TRADE */}
      {phase === 1 && <Phase1UI />}

      {/* PHASE 2: AFTER THE TRADE */}
      {phase === 2 && <Phase2UI />}

      {/* Action Buttons */}
      <div className="flex gap-4 items-center mt-8">
        <button className="px-6 py-2 bg-green-600 text-white rounded-lg font-medium hover:bg-green-700">
          Save trade
        </button>
        <button className="px-6 py-2 border border-gray-300 text-gray-700 rounded-lg font-medium hover:bg-gray-50">
          Clear
        </button>
        <span className="text-sm text-green-600 font-medium hidden">✓ Saved!</span>
      </div>
    </div>
  )
}

// ============================================================================
// PHASE 1: BEFORE THE TRADE
// ============================================================================

function Phase1UI() {
  return (
    <div className="space-y-6">
      {/* Setup */}
      <Card className="p-6">
        <div className="flex items-center gap-3 mb-6 pb-4 border-b">
          <div className="w-3 h-3 rounded-full bg-green-600"></div>
          <h3 className="font-semibold text-sm uppercase tracking-wide">Setup</h3>
        </div>
        <div className="grid grid-cols-3 gap-4">
          <div>
            <label className="text-xs text-gray-600 font-semibold mb-2 block uppercase">Pair</label>
            <select className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm">
              <option>EUR/USD</option>
              <option>GBP/USD</option>
              <option>USD/JPY</option>
              <option>AUD/USD</option>
              <option>USD/CAD</option>
              <option>NZD/USD</option>
              <option>XAU/USD</option>
              <option>Other</option>
            </select>
          </div>
          <div>
            <label className="text-xs text-gray-600 font-semibold mb-2 block uppercase">Date</label>
            <input type="date" className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm" />
          </div>
          <div>
            <label className="text-xs text-gray-600 font-semibold mb-2 block uppercase">Time</label>
            <input type="time" className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm" />
          </div>
          <div>
            <label className="text-xs text-gray-600 font-semibold mb-2 block uppercase">Session</label>
            <select className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm">
              <option>London</option>
              <option>New York</option>
              <option>Asian</option>
              <option>London/NY overlap</option>
            </select>
          </div>
          <div>
            <label className="text-xs text-gray-600 font-semibold mb-2 block uppercase">Direction</label>
            <select className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm">
              <option>Long</option>
              <option>Short</option>
            </select>
          </div>
          <div>
            <label className="text-xs text-gray-600 font-semibold mb-2 block uppercase">Strategy</label>
            <select className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm">
              <option>Breakout</option>
              <option>Trend following</option>
              <option>Mean reversion</option>
              <option>Support/Resistance</option>
              <option>Fibonacci</option>
              <option>News trade</option>
              <option>ICT / Smart money</option>
              <option>Scalp</option>
              <option>Other</option>
            </select>
          </div>
          <div>
            <label className="text-xs text-gray-600 font-semibold mb-2 block uppercase">Timeframe</label>
            <select className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm">
              <option>M1</option>
              <option>M5</option>
              <option>M15</option>
              <option>M30</option>
              <option>H1</option>
              <option>H4</option>
              <option>D1</option>
              <option>W1</option>
            </select>
          </div>
          <div>
            <label className="text-xs text-gray-600 font-semibold mb-2 block uppercase">Setup (from playbook)</label>
            <select className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm">
              <option>— none —</option>
            </select>
          </div>
        </div>
      </Card>

      {/* Market Context & Classification */}
      <Card className="p-6">
        <div className="flex items-center gap-3 mb-6 pb-4 border-b">
          <div className="w-3 h-3 rounded-full bg-amber-600"></div>
          <h3 className="font-semibold text-sm uppercase tracking-wide">Market context &amp; classification</h3>
        </div>

        <div className="space-y-6">
          {/* Trend state */}
          <div>
            <label className="text-xs text-gray-600 font-semibold mb-3 block uppercase">Trend state</label>
            <div className="flex gap-3 flex-wrap">
              {['Trending', 'Ranging', 'Expansion', 'Compression'].map((opt) => (
                <button
                  key={opt}
                  className="px-4 py-2 border border-gray-200 rounded-full text-sm font-medium hover:bg-gray-50"
                >
                  {opt}
                </button>
              ))}
            </div>
          </div>

          {/* Volatility */}
          <div>
            <label className="text-xs text-gray-600 font-semibold mb-3 block uppercase">Volatility</label>
            <div className="flex gap-3 flex-wrap">
              {['High', 'Normal', 'Low'].map((opt) => (
                <button
                  key={opt}
                  className="px-4 py-2 border border-gray-200 rounded-full text-sm font-medium hover:bg-gray-50"
                >
                  {opt}
                </button>
              ))}
            </div>
          </div>

          {/* Market bias */}
          <div>
            <label className="text-xs text-gray-600 font-semibold mb-3 block uppercase">Market bias</label>
            <div className="flex gap-3 flex-wrap">
              {['Bullish', 'Bearish', 'Neutral'].map((opt) => (
                <button
                  key={opt}
                  className="px-4 py-2 border border-gray-200 rounded-full text-sm font-medium hover:bg-gray-50"
                >
                  {opt}
                </button>
              ))}
            </div>
          </div>

          {/* Trade grade */}
          <div>
            <label className="text-xs text-gray-600 font-semibold mb-3 block uppercase">
              Trade grade <span className="font-normal text-gray-500">— auto-set from playbook, override if needed</span>
            </label>
            <div className="flex gap-3 flex-wrap">
              {['A+', 'B', 'C'].map((opt) => (
                <button
                  key={opt}
                  className="px-4 py-2 border border-gray-200 rounded-full text-sm font-medium hover:bg-gray-50"
                >
                  {opt}
                </button>
              ))}
            </div>
          </div>

          {/* Trade source */}
          <div>
            <label className="text-xs text-gray-600 font-semibold mb-3 block uppercase">
              Trade source — is this a real edge or a random trade?
            </label>
            <div className="flex gap-3 flex-wrap">
              {['Exact playbook setup', 'Playbook variation', 'Not in playbook'].map((opt) => (
                <button
                  key={opt}
                  className="px-4 py-2 border border-gray-200 rounded-full text-sm font-medium hover:bg-gray-50"
                >
                  {opt}
                </button>
              ))}
            </div>
          </div>
        </div>
      </Card>

      {/* Levels & Risk */}
      <Card className="p-6">
        <div className="flex items-center gap-3 mb-6 pb-4 border-b">
          <div className="w-3 h-3 rounded-full bg-blue-600"></div>
          <h3 className="font-semibold text-sm uppercase tracking-wide">Levels &amp; risk</h3>
        </div>
        <div className="grid grid-cols-3 gap-4 mb-4">
          <div>
            <label className="text-xs text-gray-600 font-semibold mb-2 block uppercase">Entry price</label>
            <input
              type="number"
              placeholder="1.08450"
              step="0.00001"
              className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm"
            />
          </div>
          <div>
            <label className="text-xs text-gray-600 font-semibold mb-2 block uppercase">Stop loss</label>
            <input
              type="number"
              placeholder="1.08100"
              step="0.00001"
              className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm"
            />
          </div>
          <div>
            <label className="text-xs text-gray-600 font-semibold mb-2 block uppercase">Take profit</label>
            <input
              type="number"
              placeholder="1.09200"
              step="0.00001"
              className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm"
            />
          </div>
          <div>
            <label className="text-xs text-gray-600 font-semibold mb-2 block uppercase">Lot size</label>
            <input
              type="number"
              placeholder="0.10"
              step="0.01"
              className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm"
            />
          </div>
          <div>
            <label className="text-xs text-gray-600 font-semibold mb-2 block uppercase">Pip value / lot</label>
            <input
              type="number"
              placeholder="10"
              step="0.01"
              className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm"
            />
          </div>
        </div>

        {/* Live Readout */}
        <div className="grid grid-cols-3 gap-4 p-4 bg-gray-50 rounded-lg mt-4">
          <div className="text-center">
            <div className="text-lg font-bold text-gray-900">—</div>
            <div className="text-xs text-gray-500 uppercase mt-1">SL pips</div>
          </div>
          <div className="text-center">
            <div className="text-lg font-bold text-gray-900">—</div>
            <div className="text-xs text-gray-500 uppercase mt-1">TP pips</div>
          </div>
          <div className="text-center">
            <div className="text-lg font-bold text-gray-900">—</div>
            <div className="text-xs text-gray-500 uppercase mt-1">B/E win rate</div>
          </div>
        </div>
      </Card>

      {/* Pre-trade Checklist */}
      <Card className="p-6">
        <div className="flex items-center justify-between mb-6 pb-4 border-b">
          <div className="flex items-center gap-3">
            <div className="w-3 h-3 rounded-full bg-purple-600"></div>
            <h3 className="font-semibold text-sm uppercase tracking-wide">Pre-trade checklist</h3>
          </div>
          <div className="flex gap-2">
            <button className="text-xs px-3 py-1 border border-gray-200 rounded hover:bg-gray-50">Check all</button>
            <button className="text-xs px-3 py-1 border border-gray-200 rounded hover:bg-gray-50">Clear</button>
          </div>
        </div>
        <div className="space-y-2 p-4 bg-gray-50 rounded-lg min-h-24 flex items-center justify-center text-sm text-gray-500">
          Set up your checklist in the Checklist tab, then it will appear here before every trade.
        </div>
      </Card>

      {/* Trade Thesis */}
      <Card className="p-6">
        <div className="flex items-center gap-3 mb-6 pb-4 border-b">
          <div className="w-3 h-3 rounded-full bg-amber-600"></div>
          <h3 className="font-semibold text-sm uppercase tracking-wide">Trade thesis &amp; plan</h3>
        </div>
        <div>
          <label className="text-xs text-gray-600 font-semibold mb-2 block uppercase">
            Why are you taking this trade? (bias, key levels, trigger, exit plan)
          </label>
          <textarea
            placeholder="e.g. H4 uptrend, price reclaimed the 1.0845 level after a liquidity sweep. Long on the M15 retest, SL below the wick, TP at the prior high."
            className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm min-h-24"
          ></textarea>
        </div>
      </Card>

      {/* Mental Readiness */}
      <Card className="p-6">
        <div className="flex items-center gap-3 mb-6 pb-4 border-b">
          <div className="w-3 h-3 rounded-full bg-pink-600"></div>
          <h3 className="font-semibold text-sm uppercase tracking-wide">Mental readiness</h3>
        </div>

        <div className="space-y-6">
          {/* Mood buttons */}
          <div>
            <label className="text-xs text-gray-600 font-semibold mb-3 block">How do you feel walking into this trade?</label>
            <div className="grid grid-cols-3 gap-3">
              {['😌 Calm', '💪 Confident', '😰 Anxious', '🔥 FOMO', '😤 Revenge', '😴 Tired'].map((mood) => (
                <button
                  key={mood}
                  className="px-4 py-2 border border-gray-200 rounded-lg text-sm font-medium hover:bg-gray-50"
                >
                  {mood}
                </button>
              ))}
            </div>
          </div>

          {/* Conviction slider */}
          <div>
            <label className="text-xs text-gray-600 font-semibold mb-2 block">Conviction</label>
            <div className="flex items-center gap-4">
              <input type="range" min="1" max="10" defaultValue="7" className="flex-1" />
              <span className="text-sm font-bold w-6 text-right">7</span>
            </div>
          </div>

          {/* Energy slider */}
          <div>
            <label className="text-xs text-gray-600 font-semibold mb-2 block">Energy / focus</label>
            <div className="flex items-center gap-4">
              <input type="range" min="1" max="10" defaultValue="7" className="flex-1" />
              <span className="text-sm font-bold w-6 text-right">7</span>
            </div>
          </div>

          {/* Pre-flight checks */}
          <div>
            <label className="text-xs text-gray-600 font-semibold mb-3 block">✓ Pre-flight checks</label>
            <div className="space-y-2">
              {[
                'Well rested',
                'Followed my routine',
                'A+ setup, not forcing',
                'Not revenge trading',
                'Normal position size',
                'Clear & focused',
              ].map((check) => (
                <label key={check} className="flex items-center gap-3 text-sm">
                  <input type="checkbox" className="w-4 h-4 rounded" />
                  <span>{check}</span>
                </label>
              ))}
            </div>
          </div>

          {/* Risk acceptance */}
          <div className="p-4 bg-gray-50 rounded-lg">
            <label className="flex items-center gap-3 text-sm">
              <input type="checkbox" className="w-4 h-4 rounded" />
              <span>I have accepted this loss before entering <span className="text-gray-500">$—</span></span>
            </label>
          </div>

          {/* Readiness score */}
          <div className="flex items-center gap-4 p-4 bg-gray-50 rounded-lg">
            <div className="text-center">
              <div className="text-3xl font-bold text-purple-600">—</div>
              <div className="text-xs text-gray-500 mt-1">Readiness</div>
            </div>
            <span className="text-sm font-medium text-gray-700">/10</span>
          </div>
        </div>
      </Card>

      {/* Navigation */}
      <div className="flex justify-between items-center">
        <span className="text-xs text-gray-500">Plan now — review the rest after you exit.</span>
        <button className="px-6 py-2 bg-purple-600 text-white rounded-lg font-medium hover:bg-purple-700">
          Next: review →
        </button>
      </div>
    </div>
  )
}

// ============================================================================
// PHASE 2: AFTER THE TRADE
// ============================================================================

function Phase2UI() {
  return (
    <div className="space-y-6">
      {/* Result */}
      <Card className="p-6">
        <div className="flex items-center gap-3 mb-6 pb-4 border-b">
          <div className="w-3 h-3 rounded-full bg-green-600"></div>
          <h3 className="font-semibold text-sm uppercase tracking-wide">Result</h3>
        </div>
        <div className="grid grid-cols-3 gap-4 mb-4">
          <div>
            <label className="text-xs text-gray-600 font-semibold mb-2 block uppercase">Exit price</label>
            <input
              type="number"
              placeholder="1.09000"
              step="0.00001"
              className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm"
            />
          </div>
          <div>
            <label className="text-xs text-gray-600 font-semibold mb-2 block uppercase">Outcome</label>
            <select className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm">
              <option>Win</option>
              <option>Loss</option>
              <option>Break even</option>
            </select>
          </div>
          <div>
            <label className="text-xs text-gray-600 font-semibold mb-2 block uppercase">Fees / swap</label>
            <input
              type="number"
              placeholder="0.00"
              step="0.01"
              className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm"
            />
          </div>
          <div>
            <label className="text-xs text-gray-600 font-semibold mb-2 block uppercase">MFE (best price reached)</label>
            <input
              type="number"
              placeholder="1.09150"
              step="0.00001"
              className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm"
            />
          </div>
          <div>
            <label className="text-xs text-gray-600 font-semibold mb-2 block uppercase">MAE (worst price reached)</label>
            <input
              type="number"
              placeholder="1.08200"
              step="0.00001"
              className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm"
            />
          </div>
          <div>
            <label className="text-xs text-gray-600 font-semibold mb-2 block uppercase">Trade duration (minutes)</label>
            <input
              type="number"
              placeholder="45"
              step="1"
              min="0"
              className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm"
            />
          </div>
        </div>

        {/* Trade Management */}
        <div className="mt-6">
          <label className="text-xs text-gray-600 font-semibold mb-3 block uppercase">How did you manage this trade?</label>
          <div className="flex gap-3 flex-wrap">
            {['Set & forget', 'Partial profit', 'Trailing stop', 'Manual exit', 'Scale in', 'Scale out'].map((style) => (
              <button
                key={style}
                className="px-4 py-2 border border-gray-200 rounded-full text-sm font-medium hover:bg-gray-50"
              >
                {style}
              </button>
            ))}
          </div>
        </div>
      </Card>

      {/* Execution Honesty */}
      <Card className="p-6">
        <div className="flex items-center gap-3 mb-6 pb-4 border-b">
          <div className="w-3 h-3 rounded-full bg-red-600"></div>
          <h3 className="font-semibold text-sm uppercase tracking-wide">Execution honesty</h3>
        </div>

        <p className="text-xs text-gray-600 mb-4">Be brutally honest — this is where the real edge is found.</p>

        <div className="space-y-3 mb-6">
          {[
            'Moved SL further from price',
            'Cut TP short out of fear',
            'Closed early out of fear',
            'Added to a losing trade',
            'Watched every tick',
            'Followed my exit plan',
          ].map((item) => (
            <label key={item} className="flex items-center gap-3 text-sm">
              <input type="checkbox" className="w-4 h-4 rounded" />
              <span>{item}</span>
            </label>
          ))}
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="text-xs text-gray-600 font-semibold mb-2 block uppercase">Outcome vs plan</label>
            <select className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm">
              <option>Executed exactly as planned</option>
              <option>Deviated — but acceptable</option>
              <option>Deviated — broke my rules</option>
            </select>
          </div>
          <div>
            <label className="text-xs text-gray-600 font-semibold mb-2 block uppercase">Followed plan?</label>
            <select className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm">
              <option>Yes</option>
              <option>No</option>
              <option>Partial</option>
            </select>
          </div>
        </div>
      </Card>

      {/* Emotional Response */}
      <Card className="p-6">
        <div className="flex items-center gap-3 mb-6 pb-4 border-b">
          <div className="w-3 h-3 rounded-full bg-pink-600"></div>
          <h3 className="font-semibold text-sm uppercase tracking-wide">Emotional response</h3>
        </div>

        <div className="space-y-6">
          {/* Feeling buttons */}
          <div>
            <label className="text-xs text-gray-600 font-semibold mb-3 block">How did you feel after closing?</label>
            <div className="flex gap-3 flex-wrap">
              {['🧘 Satisfied (process)', '😖 Frustrated', '😮‍💨 Relieved', '🤩 Euphoric', '😐 Indifferent'].map((feel) => (
                <button
                  key={feel}
                  className="px-4 py-2 border border-gray-200 rounded-full text-sm font-medium hover:bg-gray-50"
                >
                  {feel}
                </button>
              ))}
            </div>
          </div>

          {/* Intensity slider */}
          <div>
            <label className="text-xs text-gray-600 font-semibold mb-2 block">Emotional intensity</label>
            <div className="flex items-center gap-4">
              <input type="range" min="1" max="10" defaultValue="3" className="flex-1" />
              <span className="text-sm font-bold w-6 text-right">3</span>
            </div>
          </div>

          {/* Discipline slider */}
          <div>
            <label className="text-xs text-gray-600 font-semibold mb-2 block">Discipline</label>
            <div className="flex items-center gap-4">
              <input type="range" min="1" max="10" defaultValue="7" className="flex-1" />
              <span className="text-sm font-bold w-6 text-right">7</span>
            </div>
          </div>

          {/* Patience slider */}
          <div>
            <label className="text-xs text-gray-600 font-semibold mb-2 block">Patience</label>
            <div className="flex items-center gap-4">
              <input type="range" min="1" max="10" defaultValue="7" className="flex-1" />
              <span className="text-sm font-bold w-6 text-right">7</span>
            </div>
          </div>

          {/* Confidence slider */}
          <div>
            <label className="text-xs text-gray-600 font-semibold mb-2 block">Confidence</label>
            <div className="flex items-center gap-4">
              <input type="range" min="1" max="10" defaultValue="7" className="flex-1" />
              <span className="text-sm font-bold w-6 text-right">7</span>
            </div>
          </div>

          {/* Mistake */}
          <div>
            <label className="text-xs text-gray-600 font-semibold mb-2 block uppercase">Main mistake (if any)</label>
            <select className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm">
              <option>None</option>
              <option>Entered too early</option>
              <option>Entered too late</option>
              <option>Moved stop loss</option>
              <option>Closed too early</option>
              <option>Overtraded</option>
              <option>Revenge trade</option>
              <option>Ignored news</option>
              <option>Poor risk management</option>
              <option>FOMO entry</option>
              <option>Over-leveraged</option>
            </select>
          </div>
        </div>
      </Card>

      {/* Review & Evidence */}
      <Card className="p-6">
        <div className="flex items-center gap-3 mb-6 pb-4 border-b">
          <div className="w-3 h-3 rounded-full bg-amber-600"></div>
          <h3 className="font-semibold text-sm uppercase tracking-wide">Review &amp; evidence</h3>
        </div>

        <div className="space-y-4 mb-6">
          <div>
            <label className="text-xs text-gray-600 font-semibold mb-2 block uppercase">Post-trade review</label>
            <textarea
              placeholder="What went well? What could improve? What did the market teach you?"
              className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm min-h-20"
            ></textarea>
          </div>

          <div>
            <label className="text-xs text-gray-600 font-semibold mb-2 block uppercase">One-line lesson (the single takeaway)</label>
            <input
              type="text"
              placeholder="e.g. Wait for the retest before entering breakouts"
              className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm"
            />
          </div>
        </div>

        {/* Rating */}
        <div className="mb-6">
          <label className="text-xs text-gray-600 font-semibold mb-2 block uppercase">Trade rating (1–5)</label>
          <div className="flex gap-2">
            {[1, 2, 3, 4, 5].map((star) => (
              <button key={star} className="text-2xl text-gray-300 hover:text-amber-400 transition">
                ★
              </button>
            ))}
          </div>
        </div>

        {/* Tags */}
        <div className="mb-6">
          <label className="text-xs text-gray-600 font-semibold mb-2 block uppercase">Custom tags</label>
          <div className="flex flex-wrap gap-2 p-3 border border-gray-200 rounded-lg min-h-10 items-center bg-white">
            <input type="text" placeholder="Add tag, press Enter" className="flex-1 text-sm outline-none" />
          </div>
        </div>

        {/* Screenshots */}
        <div>
          <label className="text-xs text-gray-600 font-semibold mb-2 block uppercase">
            Chart screenshots <span className="font-normal text-gray-500">— multi-timeframe welcome, drag order</span>
          </label>
          <div className="border-2 border-dashed border-gray-300 rounded-lg p-8 text-center hover:border-green-600 hover:bg-green-50 transition cursor-pointer">
            <div className="text-2xl mb-2">📷</div>
            <p className="text-sm text-gray-600">Click, drag &amp; drop, or paste (Ctrl/Cmd+V) — add as many as you like</p>
          </div>
          <p className="text-xs text-gray-500 mt-2">
            Tip: order them as the trade unfolded (HTF context → entry → management → exit). The first shot becomes the trade's primary image.
          </p>
        </div>
      </Card>

      {/* Navigation */}
      <div className="flex justify-between items-center">
        <button className="px-6 py-2 border border-gray-300 text-gray-700 rounded-lg font-medium hover:bg-gray-50">
          ← Back to plan
        </button>
        <span className="text-xs text-gray-500">Done? Save it below.</span>
      </div>
    </div>
  )
}
