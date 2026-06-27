"use client"

import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"

interface TaskFiltersProps {
  activeTab: string
  counts: Record<string, number>
  onTabChange: (tab: string) => void
}

const tabs = [
  { id: "all", label: "All Tasks" },
  { id: "pending", label: "Pending" },
  { id: "in-progress", label: "In Progress" },
  { id: "completed", label: "Completed" },
  { id: "missed", label: "Missed" },
]

export function TaskFilters({ activeTab, counts, onTabChange }: TaskFiltersProps) {
  return (
    <div className="flex gap-2 overflow-x-auto pb-2 scrollbar-hide">
      {tabs.map((tab) => (
        <Button
          key={tab.id}
          variant={activeTab === tab.id ? "default" : "outline"}
          className={`flex-shrink-0 rounded-full px-4 ${
            activeTab === tab.id
              ? "bg-primary text-primary-foreground hover:bg-primary/90"
              : ""
          }`}
          onClick={() => onTabChange(tab.id)}
        >
          {tab.label}
          <Badge
            variant="secondary"
            className={`ml-2 rounded-full px-1.5 py-0.5 text-xs ${
              activeTab === tab.id
                ? "bg-white/20 text-white dark:bg-black/20 dark:text-white"
                : ""
            }`}
          >
            {counts[tab.id] ?? 0}
          </Badge>
        </Button>
      ))}
    </div>
  )
}
