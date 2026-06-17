'use client'

import React, { useState } from 'react'
import { Card } from '@/components/ui/card'

/**
 * DISCIPLINE PAGE - Complete prototype UI with all 5 tabs
 * No functionality - placeholder elements for backend integration
 */

export default function DisciplinePage() {
  const [activeTab, setActiveTab] = useState('rules')

  const tabs = [
    { id: 'rules', label: '📋 Rules' },
    { id: 'checkin', label: '✅ Daily Check-in' },
    { id: 'limits', label: '⚠️ Risk Limits' },
    { id: 'streak', label: '🔥 Streak' },
    { id: 'commitment', label: '🎯 Commitment' },
  ]

  return (
    <div className="space-y-6">
      {/* Tab Navigation */}
      <div className="flex gap-2 flex-wrap">
        {tabs.map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            className={`px-4 py-2 rounded-full text-sm font-medium transition ${
              activeTab === tab.id ? 'bg-red-600 text-white' : 'border border-gray-200 text-gray-700 hover:bg-gray-50'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* RULES TAB */}
      {activeTab === 'rules' && <RulesTab />}

      {/* CHECKIN TAB */}
      {activeTab === 'checkin' && <CheckinTab />}

      {/* LIMITS TAB */}
      {activeTab === 'limits' && <LimitsTab />}

      {/* STREAK TAB */}
      {activeTab === 'streak' && <StreakTab />}

      {/* COMMITMENT TAB */}
      {activeTab === 'commitment' && <CommitmentTab />}
    </div>
  )
}

// ============================================================================
// RULES TAB
// ============================================================================

function RulesTab() {
  const rules = [
    { num: 1, rule: 'No trading with the trend against me' },
    { num: 2, rule: 'Risk-reward ratio minimum 1:2' },
    { num: 3, rule: 'Max 5% account risk per trade' },
    { num: 4, rule: 'Only trade during optimal sessions' },
    { num: 5, rule: 'No revenge trading after losses' },
    { num: 6, rule: 'No moving stop losses' },
    { num: 7, rule: 'Check daily bias before opening charts' },
    { num: 8, rule: 'Complete pre-flight checklist before every trade' },
    { num: 9, rule: 'No trading in first 30 minutes of session' },
    { num: 10, rule: 'Maximum 5 trades per session' },
  ]

  return (
    <div className="space-y-6">
      {/* Your Trading Rules */}
      <Card className="p-6">
        <h3 className="font-semibold text-sm uppercase mb-4 pb-2 border-b">Your 10 non-negotiable trading rules</h3>
        <p className="text-xs text-gray-500 mb-6">Print these. Post them. Read them every morning. Break one of these = you pause trading for the day.</p>

        <div className="space-y-3">
          {rules.map((item) => (
            <div key={item.num} className="flex gap-3 p-3 bg-gray-50 rounded-lg">
              <div className="w-8 h-8 rounded-lg bg-red-100 text-red-700 font-bold flex items-center justify-center flex-shrink-0 text-sm">{item.num}</div>
              <div className="flex-1">
                <div className="font-semibold text-sm">{item.rule}</div>
              </div>
              <input type="checkbox" className="w-4 h-4 rounded border-gray-300 mt-1" defaultChecked />
            </div>
          ))}
        </div>
      </Card>

      {/* Rule Violation Tracker */}
      <Card className="p-6">
        <h3 className="font-semibold text-sm uppercase mb-4 pb-2 border-b">Rule violation tracker — all time</h3>
        <p className="text-xs text-gray-500 mb-6">Each violation has a cost. Track which rules your account pays for most.</p>

        <div className="space-y-2">
          {[
            { rule: 'Rule 5 — Revenge trading', violations: 3, cost: '-8.5R' },
            { rule: 'Rule 6 — Moved stop loss', violations: 2, cost: '-5.2R' },
            { rule: 'Rule 9 — Traded in danger hour', violations: 1, cost: '-2.1R' },
            { rule: 'Rule 1 — Traded against trend', violations: 2, cost: '-4.0R' },
          ].map((item, i) => (
            <div key={i} className="flex items-center gap-4 p-3 bg-gray-50 rounded-lg">
              <div className="flex-1">
                <div className="font-medium text-sm">{item.rule}</div>
                <div className="text-xs text-gray-500">{item.violations} violations</div>
              </div>
              <div className="text-right">
                <div className="font-bold text-red-600 text-sm">{item.cost}</div>
              </div>
            </div>
          ))}
        </div>
      </Card>

      {/* Most Expensive Rule Breaker */}
      <Card className="p-6">
        <h3 className="font-semibold text-sm uppercase mb-4 pb-2 border-b">Most expensive rule break</h3>
        <div className="p-4 bg-red-50 rounded-lg border-l-4 border-red-600">
          <div className="font-semibold text-sm">Rule 5 — Revenge trading</div>
          <div className="text-xs text-gray-600 mt-2">Total cost: -8.5R across 3 instances. That's money you'd keep by simply walking away after a loss.</div>
        </div>
      </Card>
    </div>
  )
}

// ============================================================================
// CHECKIN TAB
// ============================================================================

function CheckinTab() {
  return (
    <div className="space-y-6">
      {/* Daily Checklist Form */}
      <Card className="p-6">
        <h3 className="font-semibold text-sm uppercase mb-4 pb-2 border-b flex items-center gap-2">
          <span className="w-3 h-3 rounded-full bg-green-600"></span> Daily discipline check-in — before trading
        </h3>
        <p className="text-xs text-gray-500 mb-6">Complete this every morning before you open a chart. Each "yes" builds confidence in your process.</p>

        <div className="space-y-3">
          {[
            '1. I have read my 10 rules this morning',
            '2. I have reviewed my daily bias sheet',
            '3. I have set my R-limit for today',
            '4. I have identified optimal trading hours',
            '5. I understand todays macro context',
            '6. My stop loss and take profit are pre-calculated',
            '7. I am emotionally ready (mental state A or B, not C or D)',
            '8. I have my phone on silent / distractions minimized',
            '9. I am willing to take zero trades if my setups dont appear',
            '10. I commit to following my rules regardless of fear or greed',
          ].map((item, i) => (
            <label key={i} className="flex items-center gap-3 p-3 bg-gray-50 rounded-lg hover:bg-gray-100 transition">
              <input type="checkbox" className="w-4 h-4 rounded border-gray-300" />
              <span className="text-sm">{item}</span>
            </label>
          ))}
        </div>

        <div className="mt-6 p-4 bg-green-50 rounded-lg border border-green-200">
          <div className="flex items-center gap-3">
            <div className="text-3xl font-bold text-green-600">9/10</div>
            <div>
              <div className="font-semibold text-sm">90% Discipline Score</div>
              <div className="text-xs text-gray-600 mt-1">Excellent. You're ready to trade with full confidence.</div>
            </div>
          </div>
        </div>

        <button className="mt-6 px-4 py-2 bg-green-600 text-white rounded-lg text-sm font-medium hover:bg-green-700">
          Save daily check-in
        </button>
      </Card>

      {/* Checkin History */}
      <Card className="p-6">
        <h3 className="font-semibold text-sm uppercase mb-4 pb-2 border-b">Check-in history & scores</h3>
        <div className="h-40 bg-gray-50 rounded flex items-center justify-center text-gray-500">Chart placeholder</div>
      </Card>
    </div>
  )
}

// ============================================================================
// LIMITS TAB
// ============================================================================

function LimitsTab() {
  return (
    <div className="space-y-6">
      {/* Risk Limits Form */}
      <Card className="p-6">
        <h3 className="font-semibold text-sm uppercase mb-4 pb-2 border-b flex items-center gap-2">
          <span className="w-3 h-3 rounded-full bg-amber-600"></span> Daily risk limits & circuit breakers
        </h3>
        <p className="text-xs text-gray-500 mb-6">Set your guardrails. Once you hit a limit, you stop trading until the next day. Non-negotiable.</p>

        <div className="space-y-4 mb-8">
          {[
            { label: 'Max risk per trade (% of account)', value: '2%', color: 'bg-blue-100' },
            { label: 'Max total daily risk (% of account)', value: '5%', color: 'bg-blue-100' },
            { label: 'Max consecutive losses (then stop)', value: '3', color: 'bg-red-100' },
            { label: 'Max trades per day', value: '8', color: 'bg-amber-100' },
            { label: 'Min R:R ratio required', value: '1:2', color: 'bg-green-100' },
          ].map((limit) => (
            <div key={limit.label}>
              <label className="text-xs font-semibold text-gray-600 mb-2 block">{limit.label}</label>
              <div className="flex gap-2">
                <input type="text" defaultValue={limit.value} className="flex-1 p-3 border border-gray-200 rounded-lg text-sm" />
                <div className={`px-4 py-3 rounded-lg font-bold text-sm text-center min-w-max ${limit.color}`}>{limit.value}</div>
              </div>
            </div>
          ))}
        </div>

        <button className="px-4 py-2 bg-green-600 text-white rounded-lg text-sm font-medium hover:bg-green-700">
          Update risk limits
        </button>
      </Card>

      {/* Current Session Status */}
      <Card className="p-6">
        <h3 className="font-semibold text-sm uppercase mb-4 pb-2 border-b">Today's risk consumption</h3>
        <p className="text-xs text-gray-500 mb-6">How much of your daily limit have you already spent?</p>

        <div className="space-y-4">
          {[
            { name: 'Daily risk limit', used: 3.2, limit: 5, color: 'bg-blue-400' },
            { name: 'Trade count', used: 4, limit: 8, color: 'bg-amber-400' },
            { name: 'Consecutive losses', used: 0, limit: 3, color: 'bg-red-400' },
          ].map((metric) => (
            <div key={metric.name}>
              <div className="flex justify-between text-xs mb-2">
                <span className="font-medium">{metric.name}</span>
                <span className="text-gray-600">{metric.used} / {metric.limit}</span>
              </div>
              <div className="w-full h-4 bg-gray-200 rounded-full overflow-hidden">
                <div className={`h-full ${metric.color}`} style={{ width: `${(metric.used / metric.limit) * 100}%` }}></div>
              </div>
            </div>
          ))}
        </div>
      </Card>
    </div>
  )
}

// ============================================================================
// STREAK TAB
// ============================================================================

function StreakTab() {
  const getCurrentStreak = () => {
    // Placeholder: would calculate actual streak
    return 12
  }

  const getLongestStreak = () => {
    return 23
  }

  return (
    <div className="space-y-6">
      {/* Current Streak */}
      <div className="grid grid-cols-2 gap-6">
        <Card className="p-6">
          <h3 className="text-xs font-semibold text-gray-600 uppercase mb-4">Current streak</h3>
          <div className="text-5xl font-bold text-green-600">{getCurrentStreak()}</div>
          <div className="text-xs text-gray-500 mt-2">days following all rules</div>
        </Card>

        <Card className="p-6">
          <h3 className="text-xs font-semibold text-gray-600 uppercase mb-4">Longest streak</h3>
          <div className="text-5xl font-bold text-blue-600">{getLongestStreak()}</div>
          <div className="text-xs text-gray-500 mt-2">personal best</div>
        </Card>
      </div>

      {/* Streak Calendar (35 day grid) */}
      <Card className="p-6">
        <h3 className="font-semibold text-sm uppercase mb-4 pb-2 border-b">Your 35-day discipline streak tracker</h3>
        <p className="text-xs text-gray-500 mb-6">Green = rules followed all day. Red = broke a rule. Gray = no trading day.</p>

        <div className="grid grid-cols-7 gap-2">
          {Array.from({ length: 35 }).map((_, i) => {
            const dayNum = i + 1
            const status = dayNum <= 12 ? 'full' : dayNum === 13 ? 'broken' : dayNum <= 30 ? 'full' : 'none'
            const colors = {
              full: 'bg-green-500',
              broken: 'bg-red-500',
              none: 'bg-gray-200',
            }
            return (
              <div
                key={i}
                className={`w-12 h-12 rounded-lg ${colors[status]} flex items-center justify-center text-white text-xs font-bold cursor-pointer hover:opacity-80 transition`}
                title={`Day ${dayNum}: ${status}`}
              >
                {dayNum}
              </div>
            )
          })}
        </div>

        <div className="mt-6 flex gap-4 text-xs">
          <div className="flex items-center gap-2">
            <div className="w-4 h-4 rounded bg-green-500"></div>
            <span>Rules followed</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-4 h-4 rounded bg-red-500"></div>
            <span>Rule broken</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-4 h-4 rounded bg-gray-200"></div>
            <span>No trading</span>
          </div>
        </div>
      </Card>

      {/* Insights */}
      <Card className="p-6">
        <h3 className="font-semibold text-sm uppercase mb-4 pb-2 border-b">Streak insights</h3>
        <div className="space-y-3">
          <div className="p-3 bg-green-50 rounded-lg border-l-4 border-green-600">
            <div className="font-semibold text-sm">Weekdays &gt; Weekends</div>
            <div className="text-xs text-gray-600 mt-1">You keep your rules better on trading days than weekends.</div>
          </div>
          <div className="p-3 bg-amber-50 rounded-lg border-l-4 border-amber-600">
            <div className="font-semibold text-sm">Afternoon breaks</div>
            <div className="text-xs text-gray-600 mt-1">You often break rules in the afternoon session. Consider a daily break.</div>
          </div>
        </div>
      </Card>
    </div>
  )
}

// ============================================================================
// COMMITMENT TAB
// ============================================================================

function CommitmentTab() {
  return (
    <div className="space-y-6">
      {/* Commitment Statement */}
      <Card className="p-6">
        <h3 className="font-semibold text-sm uppercase mb-4 pb-2 border-b flex items-center gap-2">
          <span className="w-3 h-3 rounded-full bg-purple-600"></span> My trading commitment statement
        </h3>
        <p className="text-xs text-gray-500 mb-6">This is your north star. Read it every morning. It's your reason "why" when it's hard to follow the rules.</p>

        <div className="p-4 bg-purple-50 rounded-lg border border-purple-200 min-h-32 mb-4">
          <div className="italic text-sm text-gray-800">
            "I commit to trading my system with discipline, regardless of recent outcomes. I will follow my 10 rules without exception. I understand that
            wins and losses are temporary; consistency is permanent. My edge comes from process, not luck. Today I trade for the process, not for the money."
          </div>
        </div>

        <button className="px-4 py-2 border border-gray-200 text-gray-700 rounded-lg text-sm font-medium hover:bg-gray-50">
          Edit commitment statement
        </button>
      </Card>

      {/* Daily Affirmations */}
      <Card className="p-6">
        <h3 className="font-semibold text-sm uppercase mb-4 pb-2 border-b">Your daily affirmations</h3>
        <p className="text-xs text-gray-500 mb-6">Read these before you start trading. Reprogram your mind for discipline.</p>

        <div className="space-y-3">
          {[
            '✓ My rules protect me. I follow them without exception.',
            '✓ I trade the system, not the money.',
            '✓ One rule break = I pause for the day. I respect my guardrails.',
            '✓ Today is about process. The money follows automatically.',
            '✓ Patience is my competitive edge.',
            '✓ I can say no to a trade. That is a win.',
            '✓ My account is proof of my discipline.',
          ].map((affirmation, i) => (
            <div key={i} className="p-3 bg-green-50 rounded-lg flex gap-3">
              <span className="text-lg flex-shrink-0">✓</span>
              <span className="text-sm">{affirmation}</span>
            </div>
          ))}
        </div>
      </Card>

      {/* Accountability */}
      <Card className="p-6">
        <h3 className="font-semibold text-sm uppercase mb-4 pb-2 border-b">Accountability system</h3>
        <p className="text-xs text-gray-500 mb-6">Who holds you accountable? What's the consequence for breaking rules?</p>

        <div className="space-y-4">
          <div>
            <label className="text-xs font-semibold text-gray-600 mb-2 block">Accountability partner (if any)</label>
            <input type="text" placeholder="Your mentor, peer, or coach" className="w-full p-3 border border-gray-200 rounded-lg text-sm" />
          </div>

          <div>
            <label className="text-xs font-semibold text-gray-600 mb-2 block">Consequence for breaking a rule</label>
            <select className="w-full p-3 border border-gray-200 rounded-lg text-sm">
              <option>Pause trading for 1 day</option>
              <option>Reduce position size by 50% next trade</option>
              <option>Write 100 words on why I broke the rule</option>
              <option>Donate $50 to a cause I care about</option>
              <option>Other</option>
            </select>
          </div>

          <button className="px-4 py-2 bg-green-600 text-white rounded-lg text-sm font-medium hover:bg-green-700">
            Save accountability settings
          </button>
        </div>
      </Card>
    </div>
  )
}
