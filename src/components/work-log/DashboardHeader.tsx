"use client"

import { ClipboardList, User, Users, Calendar, BarChart3 } from "lucide-react"
import type { TabId } from "./hooks/useWorkLogDashboard"

interface DashboardHeaderProps {
  activeTab: TabId
  onTabChange: (tab: TabId) => void
}

const TABS: { id: TabId; label: string; icon: React.ComponentType<{ className?: string }> }[] = [
  { id: "daily", label: "Daily Log", icon: ClipboardList },
  { id: "my-logs", label: "My Logs", icon: User },
  { id: "team-feed", label: "Team Feed", icon: Users },
  { id: "calendar", label: "Calendar", icon: Calendar },
  { id: "analytics", label: "Analytics", icon: BarChart3 },
]

export function DashboardHeader({ activeTab, onTabChange }: DashboardHeaderProps) {
  return (
    <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between border-b border-border/55 pb-2">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-foreground">Daily Work Log</h1>
        <p className="text-sm text-muted-foreground mt-0.5">
          Record your daily activities, view progress, and track submission history.
        </p>
      </div>

      {/* Tab Buttons */}
      <div className="flex items-center gap-1.5 bg-card border border-border p-1 rounded-2xl self-start sm:self-auto overflow-x-auto max-w-full scrollbar-hide">
        {TABS.map(({ id, label, icon: Icon }) => (
          <button
            key={id}
            onClick={() => onTabChange(id)}
            className={`flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold tracking-tight transition-all cursor-pointer whitespace-nowrap ${
              activeTab === id
                ? "bg-primary text-primary-foreground shadow-sm"
                : "text-muted-foreground hover:text-foreground"
            }`}
          >
            <Icon className="size-4" />
            <span>{label}</span>
          </button>
        ))}
      </div>
    </div>
  )
}
