'use client'

import { useEffect, useState } from 'react'
import { useRouter, useSearchParams } from 'next/navigation'
import Link from 'next/link'
import { ChevronDown, LogOut } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { useAuth } from '@/lib/auth-context'
import { sessionsApi } from '@/lib/api-client'

interface Session {
  id: number
  name: string
  account_type: string
  account_balance?: number
  created_at: string
}

export function SessionInfoBar() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const { logout } = useAuth()
  const [session, setSession] = useState<Session | null>(null)
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    const fetchSession = async () => {
      try {
        const accountId = searchParams.get('account_id')
        if (accountId) {
          const response = await sessionsApi.getById(parseInt(accountId))
          if (response.success && response.data) {
            setSession(response.data)
          } else {
            // Fallback if no data
            console.error('No session data received')
          }
        }
      } catch (e) {
        console.error('Failed to fetch session:', e)
        // Don't crash the UI, just silently fail
      } finally {
        setIsLoading(false)
      }
    }

    fetchSession()
  }, [searchParams])

  const handleLogout = async () => {
    try {
      await logout()
      router.push('/auth/login')
    } catch (err) {
      console.error('Logout error:', err)
    }
  }

  if (isLoading || !session) {
    return (
      <div className="h-14 border-b border-border bg-card/50 flex items-center px-4 md:px-6">
        <div className="flex-1 h-8 bg-muted rounded animate-pulse" />
      </div>
    )
  }

  return (
    <div className="h-14 border-b border-border bg-card/50 flex items-center justify-between px-4 md:px-6">
      {/* Session Info */}
      <div className="flex items-center gap-4">
        <div className="flex items-center gap-3">
          <div className="w-3 h-3 rounded-full bg-primary" />
          <div>
            <p className="text-xs text-muted-foreground uppercase tracking-wide">Active Account</p>
            <p className="text-sm font-semibold text-foreground">{session.name}</p>
          </div>
        </div>

        {/* Divider */}
        <div className="w-px h-6 bg-border" />

        {/* Account Details */}
        <div className="flex items-center gap-6 text-sm">
          {session.account_balance != null && typeof session.account_balance === 'number' && (
            <div>
              <span className="text-muted-foreground">Account Balance:</span>
              <span className="ml-2 font-semibold text-foreground">
                ${session.account_balance.toLocaleString('en-US', {
                  minimumFractionDigits: 2,
                  maximumFractionDigits: 2,
                })}
              </span>
            </div>
          )}
          <div>
            <span className="text-muted-foreground">Account Type:</span>
            <span className="ml-2 inline-block px-2 py-0.5 rounded-full text-xs font-medium bg-primary/20 text-primary border border-primary/40">
              {session.account_type?.charAt(0).toUpperCase()}{session.account_type?.slice(1)}
            </span>
          </div>
        </div>
      </div>

      {/* Right Actions */}
      <div className="flex items-center gap-3">
        {/* Switch Session Button */}
        <Link href="/sessions" className="flex items-center gap-1 text-sm font-medium text-primary hover:underline">
          Switch
          <ChevronDown className="w-4 h-4" />
        </Link>

        {/* Logout Button */}
        <Button
          onClick={handleLogout}
          variant="ghost"
          size="sm"
          className="flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground"
        >
          <LogOut className="w-4 h-4" />
          Logout
        </Button>
      </div>
    </div>
  )
}
