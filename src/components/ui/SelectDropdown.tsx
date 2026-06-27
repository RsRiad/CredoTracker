"use client"

import type { ReactNode } from "react"
import { ChevronDown } from "lucide-react"

interface Props<T> {
  value: T | null
  options: { value: T; label: string }[]
  onChange: (value: T) => void
  open: boolean
  onToggle: (open: boolean) => void
  renderTrigger: (option: { value: T; label: string } | undefined) => ReactNode
  renderOption: (option: { value: T; label: string }, isSelected: boolean) => ReactNode
  placeholder?: string
  error?: boolean
  maxHeight?: string
}

export function SelectDropdown<T extends string>({
  value,
  options,
  onChange,
  open,
  onToggle,
  renderTrigger,
  renderOption,
  placeholder = "Select...",
  error,
  maxHeight = "240px",
}: Props<T>) {
  const selected = options.find((o) => o.value === value)

  return (
    <div className="relative">
      <button
        type="button"
        onClick={() => onToggle(!open)}
        className={`flex h-11 w-full items-center justify-between rounded-lg border border-input bg-background px-3 py-2 text-sm hover:bg-accent/50 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/50 focus-visible:border-ring ${error ? "border-destructive" : ""}`}
      >
        {selected ? (
          renderTrigger(selected)
        ) : (
          <span className="text-muted-foreground">{placeholder}</span>
        )}
        <ChevronDown className={`size-4 text-muted-foreground transition-transform shrink-0 ${open ? "rotate-180" : ""}`} />
      </button>

      {open && (
        <>
          <div className="fixed inset-0 z-40" onClick={() => onToggle(false)} />
          <div className="absolute z-50 mt-1.5 w-full rounded-lg border border-border bg-card shadow-lg overflow-hidden">
            <div style={{ maxHeight }} className="overflow-y-auto p-1">
              {options.map((opt) => {
                const isSelected = opt.value === value
                return (
                  <button
                    key={opt.value}
                    type="button"
                    onClick={() => {
                      onChange(opt.value)
                      onToggle(false)
                    }}
                    className={`flex w-full items-center gap-2.5 rounded-lg px-3 py-2.5 text-left hover:bg-accent transition-colors ${isSelected ? "bg-accent" : ""}`}
                  >
                    {renderOption(opt, isSelected)}
                  </button>
                )
              })}
            </div>
          </div>
        </>
      )}
    </div>
  )
}
