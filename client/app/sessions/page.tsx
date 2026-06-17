'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Card } from '@/components/ui/card'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { Spinner } from '@/components/ui/spinner'
import { ProtectedRoute } from '@/components/protected-route'
import { useAuth } from '@/lib/auth-context'
import { sessionsApi, ApiError } from '@/lib/api-client'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog'

interface Session {
  id: number
  name: string
  description?: string
  status: string
  initial_balance?: number
  current_balance?: number
  account_type?: string
  account_balance?: number
  start_date: string
  created_at: string
}

export default function SessionsPage() {
  const { user, logout } = useAuth()
  const [sessions, setSessions] = useState<Session[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [isCreating, setIsCreating] = useState(false)
  const [createError, setCreateError] = useState<string | null>(null)
  const [openDialog, setOpenDialog] = useState(false)

  const [formData, setFormData] = useState({
    name: '',
    description: '',
    account_type: 'live',
    account_balance: '',
  })

  // Fetch sessions on mount
  useEffect(() => {
    fetchSessions()
  }, [])

  const fetchSessions = async () => {
    try {
      setIsLoading(true)
      setError(null)
      const response = await sessionsApi.list(1, 20)

      if (response.success && response.data?.sessions) {
        setSessions(response.data.sessions)
      } else {
        setError('Failed to load accounts')
      }
    } catch (err) {
      const errorMessage = err instanceof ApiError ? err.message : 'Failed to load accounts'
      setError(errorMessage)
    } finally {
      setIsLoading(false)
    }
  }

  const handleCreateSession = async (e: React.FormEvent) => {
    e.preventDefault()

    // Validation
    if (!formData.name.trim()) {
      setCreateError('Account name is required')
      return
    }

    setCreateError(null)
    setIsCreating(true)

    try {
      const response = await sessionsApi.create({
        name: formData.name,
        description: formData.description || undefined,
        account_type: formData.account_type || 'live',
        account_balance: formData.account_balance ? parseFloat(formData.account_balance) : undefined,
      })

      if (response.success && response.data) {
        setSessions([response.data, ...sessions])
        setFormData({ name: '', description: '', account_type: 'live', account_balance: '' })
        setOpenDialog(false)
      } else {
        setCreateError(response.error || 'Failed to create account')
      }
    } catch (err) {
      const errorMessage = err instanceof ApiError ? err.message : 'Failed to create account'
      setCreateError(errorMessage)
    } finally {
      setIsCreating(false)
    }
  }

  const handleDeleteSession = async (sessionId: number) => {
    if (!window.confirm('Are you sure you want to delete this account? This action cannot be undone.')) {
      return
    }

    try {
      await sessionsApi.delete(sessionId)
      setSessions(sessions.filter(s => s.id !== sessionId))
    } catch (err) {
      const errorMessage = err instanceof ApiError ? err.message : 'Failed to delete account'
      alert(`Error: ${errorMessage}`)
    }
  }

  const handleLogout = async () => {
    try {
      await logout()
    } catch (err) {
      console.error('Logout error:', err)
      // Redirect to login even if logout fails
      window.location.href = '/auth/login'
    }
  }

  return (
    <ProtectedRoute>
      <div className="min-h-screen bg-background">
        {/* Header */}
        <div className="border-b border-border bg-card">
          <div className="max-w-7xl mx-auto px-4 py-4 flex items-center justify-between">
            <div>
              <h1 className="text-2xl font-bold text-foreground">FX PRO</h1>
              <p className="text-sm text-muted-foreground">Trading Accounts</p>
            </div>
            <div className="flex items-center gap-4">
              <div className="text-right">
                <p className="text-sm font-medium text-foreground">{user?.name}</p>
                <p className="text-xs text-muted-foreground">{user?.email}</p>
              </div>
              <Button
                onClick={handleLogout}
                variant="outline"
                className="border-border hover:bg-accent"
              >
                Logout
              </Button>
            </div>
          </div>
        </div>

        {/* Main Content */}
        <div className="max-w-7xl mx-auto px-4 py-8">
          {/* Title and Create Button */}
          <div className="flex items-center justify-between mb-8">
            <div>
              <h2 className="text-3xl font-bold text-foreground mb-2">Trading Accounts</h2>
              <p className="text-muted-foreground">
                Create and manage your trading accounts to track trades and performance
              </p>
            </div>

            <Dialog open={openDialog} onOpenChange={setOpenDialog}>
              <DialogTrigger asChild>
                <Button className="bg-primary text-primary-foreground hover:bg-primary/90">
                  + New Account
                </Button>
              </DialogTrigger>
              <DialogContent>
                <DialogHeader>
                  <DialogTitle>Create New Trading Account</DialogTitle>
                  <DialogDescription>
                    Create a new trading account to track your trades and performance metrics.
                  </DialogDescription>
                </DialogHeader>

                {createError && (
                  <Alert className="border-red-200 bg-red-50">
                    <AlertDescription className="text-red-800">
                      {createError}
                    </AlertDescription>
                  </Alert>
                )}

                <form onSubmit={handleCreateSession} className="space-y-4">
                  <div>
                    <label htmlFor="name" className="text-sm font-medium text-foreground">
                      Account Name *
                    </label>
                    <Input
                      id="name"
                      placeholder="e.g., My Live Account"
                      value={formData.name}
                      onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                      disabled={isCreating}
                      className="mt-1"
                    />
                  </div>

                  <div>
                    <label htmlFor="account_type" className="text-sm font-medium text-foreground">
                      Account Type
                    </label>
                    <select
                      id="account_type"
                      value={formData.account_type}
                      onChange={(e) => setFormData({ ...formData, account_type: e.target.value })}
                      disabled={isCreating}
                      className="mt-1 w-full h-9 px-3 py-1 text-base bg-transparent border border-input rounded-md shadow-xs transition-[color,box-shadow] outline-none disabled:pointer-events-none disabled:opacity-50"
                    >
                      <option value="live">Live Account</option>
                      <option value="demo">Demo Account</option>
                      <option value="propfirm">Prop Firm Account</option>
                      <option value="paper">Paper Trading</option>
                      <option value="other">Other</option>
                    </select>
                  </div>

                  <div>
                    <label htmlFor="description" className="text-sm font-medium text-foreground">
                      Description (Optional)
                    </label>
                    <Input
                      id="description"
                      placeholder="Add notes about this account..."
                      value={formData.description}
                      onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                      disabled={isCreating}
                      className="mt-1"
                    />
                  </div>

                  <div>
                    <label htmlFor="account_balance" className="text-sm font-medium text-foreground">
                      Account Balance (Optional)
                    </label>
                    <Input
                      id="account_balance"
                      type="number"
                      placeholder="50,000"
                      value={formData.account_balance}
                      onChange={(e) => setFormData({ ...formData, account_balance: e.target.value })}
                      disabled={isCreating}
                      className="mt-1"
                    />
                  </div>

                  <div className="flex gap-3 pt-4">
                    <Button
                      type="button"
                      variant="outline"
                      onClick={() => setOpenDialog(false)}
                      disabled={isCreating}
                      className="flex-1"
                    >
                      Cancel
                    </Button>
                    <Button
                      type="submit"
                      disabled={isCreating || !formData.name.trim()}
                      className="flex-1 bg-primary text-primary-foreground hover:bg-primary/90 flex items-center justify-center gap-2"
                    >
                      {isCreating && <Spinner size="sm" />}
                      {isCreating ? 'Creating...' : 'Create Account'}
                    </Button>
                  </div>
                </form>
              </DialogContent>
            </Dialog>
          </div>

          {/* Error Message */}
          {error && (
            <Alert className="mb-6 border-red-200 bg-red-50">
              <AlertDescription className="text-red-800">
                {error}
              </AlertDescription>
            </Alert>
          )}

          {/* Loading State */}
          {isLoading && (
            <div className="flex items-center justify-center py-12">
              <Spinner size="lg" />
            </div>
          )}

          {/* Empty State */}
          {!isLoading && sessions.length === 0 && (
            <div className="text-center py-12">
              <div className="mb-4">
                <svg
                  className="w-16 h-16 mx-auto text-muted-foreground"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M12 6v6m0 0v6m0-6h6m0 0h6"
                  />
                </svg>
              </div>
              <h3 className="text-lg font-semibold text-foreground mb-2">
                No Accounts Yet
              </h3>
              <p className="text-muted-foreground mb-6">
                Create your first trading account to start tracking trades and performance metrics.
              </p>
            </div>
          )}

          {/* Sessions Grid */}
          {!isLoading && sessions.length > 0 && (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {sessions.map((session) => (
                <Card
                  key={session.id}
                  className="border border-border bg-card p-6 hover:shadow-lg transition-shadow"
                >
                  <div className="mb-4">
                    <div className="flex items-start justify-between mb-2">
                      <h3 className="text-lg font-semibold text-foreground line-clamp-2">
                        {session.name}
                      </h3>
                      <span className={`text-xs px-2 py-1 rounded-full ${
                        session.status === 'active'
                          ? 'bg-green-100 text-green-800'
                          : session.status === 'paused'
                          ? 'bg-yellow-100 text-yellow-800'
                          : 'bg-gray-100 text-gray-800'
                      }`}>
                        {session.status}
                      </span>
                    </div>
                    {session.description && (
                      <p className="text-sm text-muted-foreground line-clamp-2">
                        {session.description}
                      </p>
                    )}
                  </div>

                  {/* Account Type Badge */}
                  <div className="mb-3">
                    <span className="inline-block text-xs px-2 py-1 rounded-full bg-blue-100 text-blue-800">
                      {session.account_type ? session.account_type.charAt(0).toUpperCase() + session.account_type.slice(1) : 'Account'}
                    </span>
                  </div>

                  {/* Account Balance Info */}
                  {session.account_balance && (
                    <div className="mb-4 pb-4 border-b border-border">
                      <p className="text-xs text-muted-foreground mb-1">Account Balance</p>
                      <p className="font-semibold text-foreground text-lg">
                        ${session.account_balance.toFixed(2)}
                      </p>
                    </div>
                  )}

                  {/* Start Date */}
                  <p className="text-xs text-muted-foreground mb-4">
                    Created: {new Date(session.start_date).toLocaleDateString()}
                  </p>

                  {/* Actions */}
                  <div className="flex gap-2">
                    <Link href={`/dashboard?account_id=${session.id}`} className="flex-1">
                      <Button
                        variant="outline"
                        className="w-full border-border hover:bg-accent"
                      >
                        View Dashboard
                      </Button>
                    </Link>
                    <Button
                      onClick={() => handleDeleteSession(session.id)}
                      variant="ghost"
                      className="px-3 hover:bg-red-50 hover:text-red-600"
                    >
                      Delete
                    </Button>
                  </div>
                </Card>
              ))}
            </div>
          )}
        </div>
      </div>
    </ProtectedRoute>
  )
}
