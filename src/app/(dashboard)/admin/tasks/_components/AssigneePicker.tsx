"use client"

import type { ApiMember } from "@/lib/types"
import { SelectDropdown } from "@/components/ui/SelectDropdown"
import { Avatar, AvatarImage, AvatarFallback } from "@/components/ui/avatar"
import { Check } from "lucide-react"

interface Props {
  value: string
  onChange: (name: string) => void
  open: boolean
  onToggle: (open: boolean) => void
  members: ApiMember[]
  error?: boolean
}

export function AssigneePicker({ value, onChange, open, onToggle, members, error }: Props) {
  const options = members.map((m) => ({ value: m.name, label: m.name }))

  return (
    <SelectDropdown
      value={value || null}
      options={options}
      onChange={onChange}
      open={open}
      onToggle={onToggle}
      error={error}
      placeholder="Select team member"
      renderTrigger={(opt) => {
        const member = members.find((m) => m.name === opt?.value)
        if (!member) return null
        return (
          <div className="flex items-center gap-2.5">
            <Avatar className="h-7 w-7">
              <AvatarImage src={member.avatar} alt={member.name} />
              <AvatarFallback className="text-xs bg-primary/10 text-primary">
                {member.name.charAt(0)}
              </AvatarFallback>
            </Avatar>
            <div className="flex flex-col items-start">
              <span className="font-medium text-foreground">{member.name}</span>
              <span className="text-[11px] text-muted-foreground">{member.role}</span>
            </div>
          </div>
        )
      }}
      renderOption={(opt, isSelected) => {
        const member = members.find((m) => m.name === opt.value)
        if (!member) return null
        return (
          <>
            <Avatar className="h-8 w-8">
              <AvatarImage src={member.avatar} alt={member.name} />
              <AvatarFallback className="text-xs bg-primary/10 text-primary">
                {member.name.charAt(0)}
              </AvatarFallback>
            </Avatar>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium text-foreground">{member.name}</p>
              <p className="text-[11px] text-muted-foreground">{member.role}</p>
            </div>
            {isSelected && <Check className="size-4 text-primary shrink-0" />}
          </>
        )
      }}
    />
  )
}
