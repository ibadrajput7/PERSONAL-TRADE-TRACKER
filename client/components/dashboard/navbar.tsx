'use client'

import { useTheme } from 'next-themes'
import { useRouter } from 'next/navigation'
import { Button } from '@/components/ui/button'
import { Moon, Sun, Monitor, Bell, User } from 'lucide-react'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { useEffect, useState } from 'react'
import { useAuth } from '@/lib/auth-context'

export function Navbar() {
  const { theme, setTheme, resolvedTheme } = useTheme()
  const router = useRouter()
  const { logout } = useAuth()
  const [mounted, setMounted] = useState(false)

  useEffect(() => {
    setMounted(true)
  }, [])

  const handleLogout = async () => {
    try {
      await logout()
      router.push('/auth/login')
    } catch (err) {
      console.error('Logout error:', err)
    }
  }

  // Don't render theme switcher until mounted to prevent hydration mismatch
  if (!mounted) {
    return (
      <nav className="h-16 border-b border-border bg-card flex items-center justify-between px-4 md:px-6">
        <div className="flex-1" />
        <div className="flex items-center gap-4">
          <div className="inline-flex items-center gap-0.5 p-1 rounded-full bg-muted border border-border">
            <div className="w-7 h-6 bg-muted rounded-full animate-pulse" />
            <div className="w-7 h-6 bg-muted rounded-full animate-pulse" />
            <div className="w-7 h-6 bg-muted rounded-full animate-pulse" />
          </div>
          <Button variant="ghost" size="sm" className="p-2">
            <Bell className="w-4 h-4" />
          </Button>
          <Button variant="ghost" size="sm" className="p-2">
            <User className="w-4 h-4" />
          </Button>
        </div>
      </nav>
    )
  }

  return (
    <nav className="h-16 border-b border-border bg-card flex items-center justify-between px-4 md:px-6">
      <div className="flex-1" />
      
      <div className="flex items-center gap-4">
        {/* Theme Switcher - Light / System / Dark */}
        <div className="inline-flex items-center gap-0.5 p-1 rounded-full bg-muted border border-border">
          <button
            type="button"
            onClick={() => setTheme('light')}
            className={`inline-flex items-center justify-center w-7 h-6 rounded-full transition-all ${
              theme === 'light' 
                ? 'bg-card text-primary shadow-sm' 
                : 'text-muted-foreground hover:text-foreground'
            }`}
            title="Light theme"
          >
            <Sun className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={() => setTheme('system')}
            className={`inline-flex items-center justify-center w-7 h-6 rounded-full transition-all ${
              theme === 'system' 
                ? 'bg-card text-primary shadow-sm' 
                : 'text-muted-foreground hover:text-foreground'
            }`}
            title="System theme"
          >
            <Monitor className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={() => setTheme('dark')}
            className={`inline-flex items-center justify-center w-7 h-6 rounded-full transition-all ${
              theme === 'dark' 
                ? 'bg-card text-primary shadow-sm' 
                : 'text-muted-foreground hover:text-foreground'
            }`}
            title="Dark theme"
          >
            <Moon className="w-4 h-4" />
          </button>
        </div>

        {/* Notifications */}
        <Button variant="ghost" size="sm" className="p-2">
          <Bell className="w-4 h-4" />
        </Button>

        {/* User menu */}
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="ghost" size="sm" className="p-2">
              <User className="w-4 h-4" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            <DropdownMenuLabel>Account</DropdownMenuLabel>
            <DropdownMenuSeparator />
            <DropdownMenuItem>Profile</DropdownMenuItem>
            <DropdownMenuItem>Settings</DropdownMenuItem>
            <DropdownMenuSeparator />
            <DropdownMenuItem onClick={handleLogout}>Sign out</DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </nav>
  )
}
