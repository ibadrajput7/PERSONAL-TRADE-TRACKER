'use client'

import { useState } from 'react'
import { User, Bell, Lock, Database } from 'lucide-react'

export default function SettingsPage() {
  const [tab, setTab] = useState('profile')

  const tabs = [
    { id: 'profile', label: 'Profile', icon: User },
    { id: 'notifications', label: 'Notifications', icon: Bell },
    { id: 'privacy', label: 'Privacy', icon: Lock },
    { id: 'data', label: 'Data', icon: Database },
  ]

  return (
    <div className="min-h-screen bg-gradient-to-br from-background via-background to-card p-6">
      <div className="max-w-2xl mx-auto">
        <h1 className="text-3xl font-bold text-foreground neon-glow-primary mb-2">Settings</h1>
        <p className="text-muted-foreground mb-8">Manage your account and preferences</p>

        {/* Tabs */}
        <div className="flex gap-4 mb-8 border-b border-border/50">
          {tabs.map(t => {
            const Icon = t.icon
            return (
              <button
                key={t.id}
                onClick={() => setTab(t.id)}
                className={`flex items-center gap-2 px-4 py-3 font-semibold transition-all border-b-2 ${
                  tab === t.id
                    ? 'border-primary text-primary neon-glow-primary'
                    : 'border-transparent text-muted-foreground hover:text-foreground'
                }`}
              >
                <Icon className="w-4 h-4" />
                <span className="hidden sm:inline">{t.label}</span>
              </button>
            )
          })}
        </div>

        {/* Profile Tab */}
        {tab === 'profile' && (
          <div className="card-dark p-6 space-y-4">
            <h2 className="text-lg font-bold text-foreground">Profile Information</h2>
            {[
              { label: 'Full Name', placeholder: 'John Doe' },
              { label: 'Email', placeholder: 'john@example.com' },
              { label: 'Preferred Broker', placeholder: 'Interactive Brokers' },
              { label: 'Account Size', placeholder: '10000' },
            ].map((field, idx) => (
              <div key={idx}>
                <label className="text-xs font-semibold uppercase text-muted-foreground mb-2 block">{field.label}</label>
                <input type="text" placeholder={field.placeholder} className="w-full bg-input border border-border rounded-lg px-3 py-2 text-foreground focus:outline-none focus:border-primary" />
              </div>
            ))}
            <button className="w-full px-4 py-2 rounded-lg bg-primary text-background font-semibold hover:bg-primary/90 neon-glow-primary transition-all">
              Save Changes
            </button>
          </div>
        )}

        {/* Notifications Tab */}
        {tab === 'notifications' && (
          <div className="card-dark p-6 space-y-4">
            <h2 className="text-lg font-bold text-foreground mb-6">Notification Preferences</h2>
            {[
              { label: 'Trade Alerts', desc: 'Get notified when trades are executed', checked: true },
              { label: 'Loss Alerts', desc: 'Alert when daily loss limit is approached', checked: true },
              { label: 'Analysis Updates', desc: 'Weekly market analysis summaries', checked: false },
              { label: 'Economic News Alerts', desc: 'High-impact economic events', checked: true },
            ].map((item, idx) => (
              <label key={idx} className="flex items-center gap-4 p-4 rounded-lg hover:bg-muted/20 transition-colors cursor-pointer">
                <input type="checkbox" defaultChecked={item.checked} className="w-5 h-5 accent-primary" />
                <div className="flex-1">
                  <p className="font-semibold text-foreground">{item.label}</p>
                  <p className="text-xs text-muted-foreground mt-1">{item.desc}</p>
                </div>
              </label>
            ))}
            <button className="w-full px-4 py-2 rounded-lg bg-primary text-background font-semibold hover:bg-primary/90 neon-glow-primary transition-all mt-4">
              Save Preferences
            </button>
          </div>
        )}

        {/* Privacy Tab */}
        {tab === 'privacy' && (
          <div className="card-dark p-6 space-y-4">
            <h2 className="text-lg font-bold text-foreground mb-6">Privacy & Security</h2>
            {[
              { label: 'Current Password', type: 'password' },
              { label: 'New Password', type: 'password' },
              { label: 'Confirm Password', type: 'password' },
            ].map((field, idx) => (
              <div key={idx}>
                <label className="text-xs font-semibold uppercase text-muted-foreground mb-2 block">{field.label}</label>
                <input type={field.type} placeholder="••••••••" className="w-full bg-input border border-border rounded-lg px-3 py-2 text-foreground focus:outline-none focus:border-primary" />
              </div>
            ))}
            <button className="w-full px-4 py-2 rounded-lg bg-primary text-background font-semibold hover:bg-primary/90 neon-glow-primary transition-all">
              Update Password
            </button>

            <div className="pt-6 border-t border-border/50">
              <h3 className="font-semibold text-foreground mb-2">Two-Factor Authentication</h3>
              <p className="text-sm text-muted-foreground mb-4">Add an extra layer of security to your account</p>
              <button className="px-4 py-2 rounded-lg bg-accent/20 text-accent hover:bg-accent/30 font-semibold transition-all">
                Enable 2FA
              </button>
            </div>
          </div>
        )}

        {/* Data Tab */}
        {tab === 'data' && (
          <div className="space-y-4">
            <div className="card-dark p-6 border-l-4 border-l-primary">
              <h3 className="font-bold text-foreground mb-2">Export Your Data</h3>
              <p className="text-sm text-muted-foreground mb-4">Download all your trades, journal entries, and settings as CSV files.</p>
              <button className="px-4 py-2 rounded-lg bg-accent/20 text-accent hover:bg-accent/30 font-semibold transition-all">
                Export Data
              </button>
            </div>

            <div className="card-dark p-6 border-l-4 border-l-destructive">
              <h3 className="font-bold text-foreground mb-2">Delete Account</h3>
              <p className="text-sm text-muted-foreground mb-4">Permanently delete your account and all associated data. This action cannot be undone.</p>
              <button className="px-4 py-2 rounded-lg bg-destructive/20 text-destructive hover:bg-destructive/30 font-semibold transition-all">
                Delete Account
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
