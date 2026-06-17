'use client'

import { Sidebar } from '@/components/dashboard/sidebar'
import { Navbar } from '@/components/dashboard/navbar'
import { SessionInfoBar } from '@/components/dashboard/session-info-bar'
import { ReactNode, createContext, useContext, Suspense } from 'react'
import { useSearchParams } from 'next/navigation'

// Account context — shared across all dashboard pages
const AccountContext = createContext<number>(0)

export function useAccountId() {
  return useContext(AccountContext)
}

function DashboardLayoutInner({ children }: { children: ReactNode }) {
  const searchParams = useSearchParams()
  const accountId = Number(searchParams.get('account_id') || '0')

  return (
    <AccountContext.Provider value={accountId}>
      <div className="flex h-screen overflow-hidden">
        <Sidebar accountId={accountId} />
        <div className="flex flex-col flex-1 overflow-hidden">
          <Navbar />
          <SessionInfoBar />
          <main className="flex-1 overflow-auto bg-background">
            <div className="p-4 md:p-6 lg:p-8">
              {children}
            </div>
          </main>
        </div>
      </div>
    </AccountContext.Provider>
  )
}

export default function DashboardLayout({ children }: { children: ReactNode }) {
  return (
    <Suspense fallback={null}>
      <DashboardLayoutInner>{children}</DashboardLayoutInner>
    </Suspense>
  )
}