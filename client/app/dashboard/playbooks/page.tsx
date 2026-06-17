'use client'

import React, { useState, useEffect } from 'react'
import { useSearchParams } from 'next/navigation'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Trash2, CheckCircle2, AlertCircle, Loader } from 'lucide-react'
import { playbookApi, ApiError } from '@/lib/api-client'

interface PlaybookSetup {
  id: number
  name: string
  market_condition: 'Trending' | 'Ranging' | 'Volatile' | 'Low volatility'
  timeframe: 'M15' | 'M30' | 'H1' | 'H4' | 'D1'
  session: 'London' | 'New York' | 'Asian' | 'London/NY overlap'
  target_rr: number
  historical_win_rate: number
  entry_rules: string
  invalidation: string
  created_at?: string
  updated_at?: string
}

export default function PlaybooksPage() {
  const searchParams = useSearchParams()
  const sessionId = Number(searchParams.get('account_id') || '1')

  const [setups, setSetups] = useState<PlaybookSetup[]>([])
  const [error, setError] = useState<string | null>(null)
  const [saveSuccess, setSaveSuccess] = useState(false)
  const [loading, setLoading] = useState(true)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [deletingId, setDeletingId] = useState<number | null>(null)

  const [formData, setFormData] = useState({
    name: '',
    market_condition: 'Trending' as const,
    timeframe: 'H1' as const,
    session: 'London' as const,
    target_rr: '',
    historical_win_rate: '',
    entry_rules: '',
    invalidation: '',
  })

  useEffect(() => {
    const loadSetups = async () => {
      try {
        setLoading(true)
        setError(null)
        const response = await playbookApi.listSetups(sessionId)
        if (response.success && response.data) {
          setSetups(response.data)
        }
      } catch (err) {
        setError(err instanceof ApiError ? err.message : 'Failed to load playbook setups')
      } finally {
        setLoading(false)
      }
    }

    loadSetups()
  }, [sessionId])

  const handleSaveSetup = async () => {
    if (!formData.name.trim()) {
      setError('Setup name is required')
      return
    }

    if (!formData.target_rr || formData.target_rr === '') {
      setError('Target R:R is required')
      return
    }

    if (!formData.historical_win_rate || formData.historical_win_rate === '') {
      setError('Historical win rate is required')
      return
    }

    if (!formData.entry_rules.trim()) {
      setError('Entry rules are required')
      return
    }

    if (!formData.invalidation.trim()) {
      setError('Invalidation rules are required')
      return
    }

    try {
      setIsSubmitting(true)
      setError(null)
      const response = await playbookApi.createSetup(sessionId, {
        name: formData.name,
        market_condition: formData.market_condition,
        timeframe: formData.timeframe,
        session: formData.session,
        target_rr: parseFloat(formData.target_rr),
        historical_win_rate: parseFloat(formData.historical_win_rate),
        entry_rules: formData.entry_rules,
        invalidation: formData.invalidation,
      })

      if (response.success && response.data) {
        setSetups([response.data, ...setups])
        setFormData({
          name: '',
          market_condition: 'Trending',
          timeframe: 'H1',
          session: 'London',
          target_rr: '',
          historical_win_rate: '',
          entry_rules: '',
          invalidation: '',
        })
        setSaveSuccess(true)
        setTimeout(() => setSaveSuccess(false), 2000)
      }
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Failed to save setup')
    } finally {
      setIsSubmitting(false)
    }
  }

  const handleDeleteSetup = async (id: number) => {
    try {
      setDeletingId(id)
      setError(null)
      await playbookApi.deleteSetup(sessionId, id)
      setSetups(setups.filter(setup => setup.id !== id))
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Failed to delete setup')
    } finally {
      setDeletingId(null)
    }
  }

  return (
    <div className="space-y-4">
      {/* Error message */}
      {error && (
        <Card className="border-red-200 bg-red-50 shadow-sm">
          <div className="p-4 flex items-center gap-3">
            <AlertCircle className="w-5 h-5 text-red-600 flex-shrink-0" />
            <p className="text-sm font-medium text-red-900">{error}</p>
          </div>
        </Card>
      )}

      {/* Add Setup Card */}
      <Card className="border-0 bg-white shadow-sm">
        <div className="p-6 space-y-4">
          <div className="flex items-center gap-3 mb-2">
            <div className="w-2 h-2 rounded-full bg-purple-600"></div>
            <h2 className="text-lg font-semibold">Add setup</h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* Setup name */}
            <div className="md:col-span-2 space-y-2">
              <label className="text-sm font-medium text-gray-700">Setup name</label>
              <Input
                type="text"
                placeholder="e.g. London breakout long"
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                disabled={isSubmitting}
                className="text-sm"
              />
            </div>

            {/* Market condition */}
            <div className="space-y-2">
              <label className="text-sm font-medium text-gray-700">Market condition</label>
              <Select value={formData.market_condition} onValueChange={(value: any) => setFormData({ ...formData, market_condition: value })} disabled={isSubmitting}>
                <SelectTrigger className="text-sm">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="Trending">Trending</SelectItem>
                  <SelectItem value="Ranging">Ranging</SelectItem>
                  <SelectItem value="Volatile">Volatile</SelectItem>
                  <SelectItem value="Low volatility">Low volatility</SelectItem>
                </SelectContent>
              </Select>
            </div>

            {/* Timeframe */}
            <div className="space-y-2">
              <label className="text-sm font-medium text-gray-700">Timeframe</label>
              <Select value={formData.timeframe} onValueChange={(value: any) => setFormData({ ...formData, timeframe: value })} disabled={isSubmitting}>
                <SelectTrigger className="text-sm">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="M15">M15</SelectItem>
                  <SelectItem value="M30">M30</SelectItem>
                  <SelectItem value="H1">H1</SelectItem>
                  <SelectItem value="H4">H4</SelectItem>
                  <SelectItem value="D1">D1</SelectItem>
                </SelectContent>
              </Select>
            </div>

            {/* Session */}
            <div className="space-y-2">
              <label className="text-sm font-medium text-gray-700">Session</label>
              <Select value={formData.session} onValueChange={(value: any) => setFormData({ ...formData, session: value })} disabled={isSubmitting}>
                <SelectTrigger className="text-sm">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="London">London</SelectItem>
                  <SelectItem value="New York">New York</SelectItem>
                  <SelectItem value="Asian">Asian</SelectItem>
                  <SelectItem value="London/NY overlap">London/NY overlap</SelectItem>
                </SelectContent>
              </Select>
            </div>

            {/* Target R:R */}
            <div className="space-y-2">
              <label className="text-sm font-medium text-gray-700">Target R:R</label>
              <Input
                type="number"
                placeholder="2.0"
                value={formData.target_rr}
                onChange={(e) => setFormData({ ...formData, target_rr: e.target.value })}
                step="0.1"
                disabled={isSubmitting}
                className="text-sm"
              />
            </div>

            {/* Historical win rate */}
            <div className="space-y-2">
              <label className="text-sm font-medium text-gray-700">Historical win rate %</label>
              <Input
                type="number"
                placeholder="60"
                value={formData.historical_win_rate}
                onChange={(e) => setFormData({ ...formData, historical_win_rate: e.target.value })}
                disabled={isSubmitting}
                className="text-sm"
              />
            </div>

            {/* Entry rules */}
            <div className="md:col-span-2 space-y-2">
              <label className="text-sm font-medium text-gray-700">Entry rules</label>
              <textarea
                placeholder="What conditions must exist for entry?"
                value={formData.entry_rules}
                onChange={(e) => setFormData({ ...formData, entry_rules: e.target.value })}
                disabled={isSubmitting}
                rows={3}
                className="w-full px-3 py-2 text-sm border border-gray-300 rounded-md resize-none focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:opacity-50"
              />
            </div>

            {/* Invalidation */}
            <div className="md:col-span-2 space-y-2">
              <label className="text-sm font-medium text-gray-700">Invalidation</label>
              <textarea
                placeholder="What makes this setup fail?"
                value={formData.invalidation}
                onChange={(e) => setFormData({ ...formData, invalidation: e.target.value })}
                disabled={isSubmitting}
                rows={3}
                className="w-full px-3 py-2 text-sm border border-gray-300 rounded-md resize-none focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:opacity-50"
              />
            </div>
          </div>

          <div className="flex items-center gap-2 pt-2">
            <Button
              onClick={handleSaveSetup}
              disabled={isSubmitting || loading}
              className="bg-blue-600 hover:bg-blue-700 text-white disabled:opacity-50"
            >
              {isSubmitting ? (
                <span className="flex items-center gap-2">
                  <Loader className="w-4 h-4 animate-spin" />
                  Saving...
                </span>
              ) : saveSuccess ? (
                <span className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4" />
                  Saved!
                </span>
              ) : (
                'Save setup'
              )}
            </Button>
          </div>
        </div>
      </Card>

      {/* Setup List */}
      <Card className="border-0 bg-white shadow-sm">
        <div className="p-6">
          {loading ? (
            <div className="text-center py-8">
              <Loader className="w-5 h-5 animate-spin mx-auto text-gray-400" />
              <p className="text-sm text-gray-500 mt-2">Loading setups...</p>
            </div>
          ) : setups.length > 0 ? (
            <div className="space-y-3">
              <div className="flex items-center gap-3 mb-4">
                <div className="w-2 h-2 rounded-full bg-purple-600"></div>
                <h3 className="text-sm font-semibold">Playbook ({setups.length} setups)</h3>
              </div>

              <div className="space-y-3">
                {setups.map((setup) => (
                  <div key={setup.id} className="p-4 border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors">
                    <div className="flex items-start justify-between mb-2">
                      <div>
                        <h4 className="font-medium text-gray-900 text-sm">{setup.name}</h4>
                        <div className="flex flex-wrap gap-1.5 mt-2">
                          <span className="text-xs px-2 py-0.5 bg-blue-100 text-blue-700 rounded-full">{setup.timeframe}</span>
                          <span className="text-xs px-2 py-0.5 bg-amber-100 text-amber-700 rounded-full">{setup.session}</span>
                          <span className="text-xs px-2 py-0.5 bg-purple-100 text-purple-700 rounded-full">{setup.market_condition}</span>
                          {setup.target_rr && (
                            <span className="text-xs px-2 py-0.5 bg-green-100 text-green-700 rounded-full">R:R {setup.target_rr}</span>
                          )}
                        </div>
                      </div>
                      <button
                        onClick={() => handleDeleteSetup(setup.id)}
                        disabled={deletingId === setup.id}
                        className="p-1.5 text-gray-400 hover:text-red-600 transition-colors disabled:opacity-50"
                        aria-label="Delete setup"
                      >
                        {deletingId === setup.id ? (
                          <Loader className="w-4 h-4 animate-spin" />
                        ) : (
                          <Trash2 className="w-4 h-4" />
                        )}
                      </button>
                    </div>

                    {setup.entry_rules && (
                      <p className="text-xs text-gray-600 mt-2">
                        <strong className="text-gray-800">Rules:</strong> {setup.entry_rules}
                      </p>
                    )}
                    {setup.invalidation && (
                      <p className="text-xs text-gray-600 mt-1">
                        <strong className="text-red-600">Invalidation:</strong> {setup.invalidation}
                      </p>
                    )}
                  </div>
                ))}
              </div>
            </div>
          ) : (
            <div className="text-center py-8">
              <p className="text-sm text-gray-500">No setups yet. Create your first setup above.</p>
            </div>
          )}
        </div>
      </Card>
    </div>
  )
}