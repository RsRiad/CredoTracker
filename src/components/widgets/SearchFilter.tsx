"use client"

import { Search } from "lucide-react"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"

interface SearchFilterProps {
  query: string
  onQueryChange: (value: string) => void
  statusFilter: string
  onStatusChange: (value: string) => void
  placeholder?: string
  statuses?: { value: string; label: string }[]
}

const defaultStatuses = [
  { value: "all", label: "All Statuses" },
  { value: "active", label: "Active" },
  { value: "away", label: "Away" },
  { value: "inactive", label: "Inactive" },
]

export function SearchFilter({
  query,
  onQueryChange,
  statusFilter,
  onStatusChange,
  placeholder = "Search...",
  statuses = defaultStatuses,
}: SearchFilterProps) {
  return (
    <div className="flex items-center gap-3 flex-wrap">
      <div className="relative flex-1 max-w-[380px] min-w-[200px]">
        <Search className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground pointer-events-none" />
        <input
          className="w-full h-10 pl-9 pr-3 bg-card border border-input rounded-lg text-sm text-foreground focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring"
          placeholder={placeholder}
          value={query}
          onChange={(e) => onQueryChange(e.target.value)}
        />
      </div>
      <Select value={statusFilter} onValueChange={(v) => { if (v) onStatusChange(v); }}>
        <SelectTrigger className="h-10 w-auto min-w-[140px]">
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          {statuses.map((s) => (
            <SelectItem key={s.value} value={s.value}>
              {s.label}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </div>
  )
}
