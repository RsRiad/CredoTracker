"use client"

import type { TaskPriority } from "@/lib/tasks"
import { priorities } from "@/lib/task-constants"
import { SelectDropdown } from "@/components/ui/SelectDropdown"
import { Check } from "lucide-react"

interface Props {
  value: TaskPriority | ""
  onChange: (v: TaskPriority) => void
  open: boolean
  onToggle: (open: boolean) => void
  error?: boolean
}

export function PriorityPicker({ value, onChange, open, onToggle, error }: Props) {
  const options = priorities.map((p) => ({ value: p.value, label: p.label }))

  return (
    <SelectDropdown
      value={value || null}
      options={options}
      onChange={(v) => onChange(v as TaskPriority)}
      open={open}
      onToggle={onToggle}
      error={error}
      placeholder="Select priority level"
      renderTrigger={(opt) => {
        const p = priorities.find((x) => x.value === opt?.value)
        if (!p) return null
        return (
          <div className="flex items-center gap-2">
            <span className={`size-2 rounded-full ${p.dot}`} />
            <span className="font-medium text-foreground">{p.label}</span>
          </div>
        )
      }}
      renderOption={(opt, isSelected) => {
        const p = priorities.find((x) => x.value === opt.value)
        if (!p) return null
        return (
          <>
            <span className={`size-2.5 rounded-full ${p.dot}`} />
            <span className="text-sm font-medium text-foreground">{p.label}</span>
            {isSelected && <Check className="size-4 text-primary ml-auto" />}
          </>
        )
      }}
    />
  )
}
