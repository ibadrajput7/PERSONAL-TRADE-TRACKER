'use client'

type Tab = { id: string; label: string }

type PageTabsProps = {
  tabs: Tab[]
  active: string
  onChange: (id: string) => void
}

export function PageTabs({ tabs, active, onChange }: PageTabsProps) {
  return (
    <div className="flex flex-wrap gap-2 mb-6">
      {tabs.map((tab) => (
        <button
          key={tab.id}
          type="button"
          onClick={() => onChange(tab.id)}
          className={`px-3 py-2 rounded-lg text-xs font-semibold transition-all border ${
            active === tab.id
              ? 'bg-primary/20 text-primary border-primary/40'
              : 'bg-muted/20 text-muted-foreground border-border hover:text-foreground'
          }`}
        >
          {tab.label}
        </button>
      ))}
    </div>
  )
}
