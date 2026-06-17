'use client'

import { useState } from 'react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { Button } from '@/components/ui/button'
import {
  BarChart3,
  TrendingUp,
  BookOpen,
  Brain,
  BookMarked,
  Calendar,
  Settings,
  Menu,
  X,
  Zap,
  Image,
  CheckSquare,
  Eye,
  Lightbulb,
  Cpu,
  ClipboardList,
  Shield,
  LucideIcon,
} from 'lucide-react'

const iconMap: Record<string, LucideIcon> = {
  BarChart3,
  TrendingUp,
  BookOpen,
  Brain,
  BookMarked,
  Calendar,
  Settings,
  Zap,
  Image,
  CheckSquare,
  Eye,
  Lightbulb,
  Cpu,
  ClipboardList,
  Shield,
}

const navigationItems = [
  { label: 'TRADING', items: [
    { href: '/dashboard', label: 'Dashboard', icon: 'BarChart3' },
    { href: '/dashboard/log-trade', label: 'Log trade', icon: 'TrendingUp' },
    { href: '/dashboard/trades', label: 'Trades', icon: 'TrendingUp' },
    { href: '/dashboard/checklist', label: 'Checklist', icon: 'CheckSquare' },
    { href: '/dashboard/rr-calc', label: 'R:R calc', icon: 'Zap' },
    { href: '/dashboard/position-size', label: 'Position size', icon: 'Zap' },
  ]},
  { label: 'STRATEGIES', items: [
    { href: '/dashboard/playbooks', label: 'Playbook', icon: 'BookMarked' },
    { href: '/dashboard/missed', label: 'Missed', icon: 'Eye' },
    { href: '/dashboard/edge', label: 'Edge finder', icon: 'Lightbulb' },
    { href: '/dashboard/simulator', label: 'Simulator', icon: 'Cpu' },
  ]},
  { label: 'ANALYTICS', items: [
    { href: '/dashboard/analytics', label: 'Analytics', icon: 'BarChart3' },
    { href: '/dashboard/advanced', label: 'Advanced', icon: 'Cpu' },
    { href: '/dashboard/review', label: 'Review', icon: 'ClipboardList' },
    { href: '/dashboard/calendar', label: 'Calendar', icon: 'Calendar' },
  ]},
  { label: 'PSYCHOLOGY', items: [
    { href: '/dashboard/psychology', label: 'Psychology', icon: 'Brain' },
    { href: '/dashboard/discipline', label: 'Discipline', icon: 'Shield' },
    { href: '/dashboard/mindset', label: 'Mindset', icon: 'Zap' },
    { href: '/dashboard/ai-coach', label: 'AI coach', icon: 'Cpu' },
  ]},
  { label: 'TOOLS', items: [
    { href: '/dashboard/screenshots', label: 'Screenshots', icon: 'Image' },
    { href: '/dashboard/journal', label: 'Journal', icon: 'BookOpen' },
    { href: '/dashboard/settings', label: 'Settings', icon: 'Settings' },
  ]},
]

interface SidebarProps {
  accountId: number
}

export function Sidebar({ accountId }: SidebarProps) {
  const pathname = usePathname()
  const [isOpen, setIsOpen] = useState(false)

  const isActive = (href: string) => {
    if (href === '/dashboard') return pathname === '/dashboard'
    return pathname.startsWith(href)
  }

  // Appends account_id to every nav link so it's never lost on navigation
  const buildHref = (href: string) => {
    if (!accountId) return href
    return `${href}?account_id=${accountId}`
  }

  return (
    <>
      {/* Mobile menu button */}
      <div className="fixed top-4 left-4 z-50 md:hidden">
        <Button
          variant="ghost"
          size="sm"
          onClick={() => setIsOpen(!isOpen)}
          className="p-2"
        >
          {isOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
        </Button>
      </div>

      {/* Sidebar */}
      <aside
        className={`fixed md:relative z-40 h-screen w-64 bg-gradient-to-b from-card to-background border-r border-border/50 glass-morphism transition-transform duration-300 flex flex-col ${
          isOpen ? 'translate-x-0' : '-translate-x-full md:translate-x-0'
        }`}
      >
        {/* Logo */}
        <div className="p-6 border-b border-primary/20 neon-border-primary">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-primary via-accent to-secondary flex items-center justify-center shadow-lg shadow-primary/30 neon-glow-primary">
              <Zap className="w-5 h-5 text-background" />
            </div>
            <div className="flex-1">
              <h1 className="text-lg font-bold text-foreground neon-glow-primary">FX PRO</h1>
              <p className="text-xs text-primary font-semibold">Trading Journal</p>
            </div>
          </div>
        </div>

        {/* Navigation */}
        <nav className="flex-1 overflow-y-auto p-4 space-y-6">
          {navigationItems.map((group) => (
            <div key={group.label} className="space-y-2">
              <p className="text-xs font-bold uppercase tracking-widest text-primary px-2 mb-3">
                {group.label}
              </p>
              {group.items.map((item) => {
                const Icon = iconMap[item.icon] || BarChart3
                const active = isActive(item.href)
                return (
                  <Link key={item.href} href={buildHref(item.href)}>
                    <button
                      onClick={() => setIsOpen(false)}
                      className={`w-full flex items-center gap-3 px-4 py-2.5 rounded-lg text-sm font-medium transition-all duration-200 ${
                        active
                          ? 'bg-primary/20 text-primary neon-glow-primary border border-primary/40 shadow-lg shadow-primary/20'
                          : 'text-muted-foreground hover:text-foreground hover:bg-muted/20 border border-transparent'
                      }`}
                    >
                      <Icon className="w-4 h-4 flex-shrink-0" />
                      <span>{item.label}</span>
                    </button>
                  </Link>
                )
              })}
            </div>
          ))}
        </nav>

        {/* Footer */}
        <div className="p-4 border-t border-border space-y-2">
          <p className="text-xs text-muted-foreground px-2">
            © 2024 Trading Journal
          </p>
        </div>
      </aside>

      {/* Mobile overlay */}
      {isOpen && (
        <div
          className="fixed inset-0 bg-black/50 z-30 md:hidden"
          onClick={() => setIsOpen(false)}
        />
      )}
    </>
  )
}