"use client"

interface QuickFiltersProps {
  selectedFilter: string
  onFilterChange: (filter: string) => void
}

export function QuickFilters({ selectedFilter, onFilterChange }: QuickFiltersProps) {
  const filterTags = [
    { label: "All", value: "All" },
    { label: "Bug Fix", value: "Bug Fix" },
    { label: "Feature Dev", value: "Feature Dev" },
    { label: "Research", value: "Research" },
    { label: "Design", value: "Design" },
    { label: "Testing", value: "Testing" },
    { label: "Meeting", value: "Meeting" },
    { label: "Other", value: "Other" },
  ]

  return (
    <div className="rounded-2xl border border-border bg-card p-5 shadow-sm space-y-3.5">
      <h3 className="font-semibold text-sm text-card-foreground">Quick Filters</h3>
      <div className="flex flex-wrap gap-2">
        {filterTags.map((tag) => {
          const isActive = selectedFilter === tag.value
          return (
            <button
              key={tag.value}
              onClick={() => onFilterChange(tag.value)}
              className={`px-3.5 py-1.5 rounded-full text-xs font-medium transition-colors cursor-pointer ${
                isActive
                  ? "bg-primary text-primary-foreground font-semibold shadow-sm"
                  : "bg-muted/40 hover:bg-muted text-muted-foreground hover:text-foreground border border-border/30"
              }`}
            >
              {tag.label}
            </button>
          )
        })}
      </div>
    </div>
  )
}
