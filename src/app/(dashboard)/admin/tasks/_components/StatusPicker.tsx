"use client"

import type { TaskStatus } from "@/lib/tasks"
import { statuses } from "@/lib/task-constants"
import { SelectDropdown } from "@/components/ui/SelectDropdown"
import { Check } from "lucide-react"

interface Props {
  value: TaskStatus
  onChange: (v: TaskStatus) => void
  open: boolean
  onToggle: (open: boolean) => void
}

export function StatusPicker({ value, onChange, open, onToggle }: Props) {
  const options = statuses.map((s) => ({ value: s.value, label: s.label }))

  return (
    <SelectDropdown
      value={value}
      options={options}
      onChange={(v) => onChange(v as TaskStatus)}
      open={open}
      onToggle={onToggle}
      placeholder="Select status"
      renderTrigger={(opt) => {
        const s = statuses.find((x) => x.value === opt?.value)
        if (!s) return null
        return (
          <div className="flex items-center gap-2">
            <span className={`size-2 rounded-full ${s.dot}`} />
            <span className="font-medium text-foreground">{s.label}</span>
          </div>
        )
      }}
      renderOption={(opt, isSelected) => {
        const s = statuses.find((x) => x.value === opt.value)
        if (!s) return null
        return (
          <>
            <span className={`size-2.5 rounded-full ${s.dot}`} />
            <span className="text-sm font-medium text-foreground">{s.label}</span>
            {isSelected && <Check className="size-4 text-primary ml-auto" />}
          </>
        )
      }}
    />
  )
}
