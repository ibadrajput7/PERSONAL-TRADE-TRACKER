'use client'

import React, { useState, useEffect } from 'react'
import { Card } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { Trash2, CheckCircle2, AlertCircle, Loader } from 'lucide-react'
import { checklistApi, ApiError } from '@/lib/api-client'
import { useAccountId } from '@/app/dashboard/layout'

interface ChecklistItem {
  id: number
  text: string
  importance: 'must to have' | 'nice to have'
  is_active: boolean
  created_at?: string
  updated_at?: string
}

export default function ChecklistPage() {
  const sessionId = useAccountId()

  const [criteria, setCriteria] = useState('')
  const [importance, setImportance] = useState<'must to have' | 'nice to have'>('must to have')
  const [checklist, setChecklist] = useState<ChecklistItem[]>([])
  const [addSuccess, setAddSuccess] = useState(false)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [deletingId, setDeletingId] = useState<number | null>(null)

  useEffect(() => {
    if (!sessionId) {
      setLoading(false)
      return
    }
    const loadChecklist = async () => {
      try {
        setLoading(true)
        setError(null)
        const response = await checklistApi.listItems(sessionId)
        if (response.success && response.data) {
          setChecklist(response.data)
        }
      } catch (err) {
        setError(err instanceof ApiError ? err.message : 'Failed to load checklist')
      } finally {
        setLoading(false)
      }
    }
    loadChecklist()
  }, [sessionId])

  const handleAddCriteria = async () => {
    if (!criteria.trim() || isSubmitting || !sessionId) return
    try {
      setIsSubmitting(true)
      setError(null)
      const response = await checklistApi.createItem(sessionId, {
        text: criteria.trim(),
        importance,
        is_active: true,
      })
      if (response.success && response.data) {
        setChecklist(prev => [...prev, response.data])
        setCriteria('')
        setImportance('must to have')
        setAddSuccess(true)
        setTimeout(() => setAddSuccess(false), 2000)
      }
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Failed to add criteria')
    } finally {
      setIsSubmitting(false)
    }
  }

  const handleDeleteItem = async (id: number) => {
    try {
      setDeletingId(id)
      setError(null)
      await checklistApi.deleteItem(sessionId, id)
      setChecklist(prev => prev.filter(item => item.id !== id))
      setChecked(prev => {
        const next = { ...prev }
        delete next[id]
        return next
      })
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Failed to delete criteria')
    } finally {
      setDeletingId(null)
    }
  }

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !isSubmitting) handleAddCriteria()
  }

  // Grouping
  const mustItems = checklist.filter(c => c.importance === 'must to have')
  const niceItems = checklist.filter(c => c.importance === 'nice to have')

  if (!sessionId) {
    return (
      <div className="flex items-center justify-center h-64">
        <p className="text-muted-foreground text-sm">
          No trading account selected. Please go back and select an account.
        </p>
      </div>
    )
  }

  return (
    <div className="space-y-4">

      {/* Error */}
      {error && (
        <Card className="border-red-200 bg-red-50 shadow-sm">
          <div className="p-4 flex items-center gap-3">
            <AlertCircle className="w-5 h-5 text-red-600 flex-shrink-0" />
            <p className="text-sm font-medium text-red-900">{error}</p>
          </div>
        </Card>
      )}

      {/* ── SECTION 1: Builder ── */}
      <Card className="border-0 bg-card shadow-sm">
        <div className="p-6 space-y-4">
          <div className="flex items-center gap-2">
            <div className="w-2 h-2 rounded-full bg-purple-500" />
            <h2 className="text-xs font-bold uppercase tracking-widest text-muted-foreground">
              Build your pre-trade checklist
            </h2>
          </div>
          <p className="text-xs text-muted-foreground">
            Define criteria you must check before entering a trade. Adherence is tracked across all trades.
          </p>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label className="text-xs font-medium text-muted-foreground">Criteria</label>
              <Input
                type="text"
                placeholder="e.g. Price above 200 EMA"
                value={criteria}
                onChange={e => setCriteria(e.target.value)}
                onKeyPress={handleKeyPress}
                disabled={isSubmitting}
                className="text-sm"
              />
            </div>
            <div className="space-y-1.5">
              <label className="text-xs font-medium text-muted-foreground">Importance</label>
              <Select
                value={importance}
                onValueChange={(v: 'must to have' | 'nice to have') => setImportance(v)}
                disabled={isSubmitting}
              >
                <SelectTrigger className="text-sm">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="must to have">Must have</SelectItem>
                  <SelectItem value="nice to have">Nice to have</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          <Button
            onClick={handleAddCriteria}
            disabled={isSubmitting || loading || !criteria.trim()}
            className="w-full bg-blue-600 hover:bg-blue-700 text-white disabled:opacity-50"
          >
            {isSubmitting ? (
              <span className="flex items-center gap-2">
                <Loader className="w-4 h-4 animate-spin" /> Adding...
              </span>
            ) : addSuccess ? (
              <span className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4" /> Added!
              </span>
            ) : (
              'Add criteria'
            )}
          </Button>
        </div>
      </Card>

      {/* ── SECTION 2: Your checklist (management — with delete) ── */}
      <Card className="border-0 bg-card shadow-sm">
        <div className="p-6">
          {loading ? (
            <div className="text-center py-8">
              <Loader className="w-5 h-5 animate-spin mx-auto text-muted-foreground" />
              <p className="text-sm text-muted-foreground mt-2">Loading checklist...</p>
            </div>
          ) : checklist.length > 0 ? (
            <div>
              <div className="flex items-center gap-2 mb-4">
                <div className="w-2 h-2 rounded-full bg-purple-500" />
                <h3 className="text-xs font-bold uppercase tracking-widest text-muted-foreground">
                  Your checklist ({checklist.length} items)
                </h3>
              </div>

              {/* Must have group */}
              {mustItems.length > 0 && (
                <div className="mb-3">
                  <p className="text-xs font-semibold uppercase tracking-wider text-green-700 mb-1">
                    Must have
                  </p>
                  {mustItems.map(item => (
                    <div
                      key={item.id}
                      className="flex items-center gap-3 py-2 border-b border-border last:border-b-0 text-sm"
                    >
                      <input
                        type="checkbox"
                        disabled
                        className="w-4 h-4 accent-green-600 cursor-default"
                      />
                      <span className="flex-1 text-foreground">{item.text}</span>
                      <span className="text-xs px-2 py-0.5 rounded-full font-medium bg-green-100 text-green-700">
                        Must have
                      </span>
                      <button
                        onClick={() => handleDeleteItem(item.id)}
                        disabled={deletingId === item.id}
                        className="p-1.5 text-muted-foreground hover:text-red-600 transition-colors disabled:opacity-50"
                        aria-label="Delete"
                      >
                        {deletingId === item.id
                          ? <Loader className="w-4 h-4 animate-spin" />
                          : <Trash2 className="w-4 h-4" />}
                      </button>
                    </div>
                  ))}
                </div>
              )}

              {/* Nice to have group */}
              {niceItems.length > 0 && (
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wider text-amber-700 mb-1">
                    Nice to have
                  </p>
                  {niceItems.map(item => (
                    <div
                      key={item.id}
                      className="flex items-center gap-3 py-2 border-b border-border last:border-b-0 text-sm"
                    >
                      <input
                        type="checkbox"
                        disabled
                        className="w-4 h-4 accent-green-600 cursor-default"
                      />
                      <span className="flex-1 text-foreground">{item.text}</span>
                      <span className="text-xs px-2 py-0.5 rounded-full font-medium bg-amber-100 text-amber-700">
                        Nice to have
                      </span>
                      <button
                        onClick={() => handleDeleteItem(item.id)}
                        disabled={deletingId === item.id}
                        className="p-1.5 text-muted-foreground hover:text-red-600 transition-colors disabled:opacity-50"
                        aria-label="Delete"
                      >
                        {deletingId === item.id
                          ? <Loader className="w-4 h-4 animate-spin" />
                          : <Trash2 className="w-4 h-4" />}
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          ) : (
            <div className="text-center py-8">
              <p className="text-sm text-muted-foreground">
                Add your first checklist item above.
              </p>
            </div>
          )}
        </div>
      </Card>

      {/* ── SECTION 3: Adherence chart ── */}
      <Card className="border-0 bg-card shadow-sm">
        <div className="p-6">
          <div className="flex items-center gap-2 mb-4">
            <div className="w-2 h-2 rounded-full bg-blue-500" />
            <h3 className="text-xs font-bold uppercase tracking-widest text-muted-foreground">
              Checklist adherence
            </h3>
          </div>
          <div className="h-40 bg-muted/30 rounded-md flex items-center justify-center">
            <p className="text-sm text-muted-foreground">
              Adherence chart — available once trades are logged
            </p>
          </div>
        </div>
      </Card>

    </div>
  )
}