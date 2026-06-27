"use client"

import type { Employee } from "@/lib/employees"
import { formatDate } from "@/lib/format-utils"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Button } from "@/components/ui/button"
import { Mail, Phone, Calendar, Edit, Trash2 } from "lucide-react"

interface Props {
  employee: Employee
  onEdit: (employee: Employee) => void
  onDelete: (employee: Employee) => void
}

export function EmployeeProfilePanel({ employee, onEdit, onDelete }: Props) {
  return (
    <div className="flex flex-col h-full">
      <div className="flex flex-col items-center mb-6">
        <div className="relative mb-3">
          <Avatar className="h-[100px] w-[100px]">
            <AvatarImage src={employee.avatar} alt={employee.name} />
            <AvatarFallback>{employee.name.charAt(0)}</AvatarFallback>
          </Avatar>
          <div className="absolute bottom-1 right-1 w-4 h-4 rounded-full bg-emerald-500 border-[2.5px] border-card" />
        </div>
        <p className="text-lg font-bold text-foreground">{employee.name}</p>
        <p className="text-sm text-muted-foreground mt-0.5">{employee.role}</p>
      </div>

      <div className="mb-5 space-y-1">
        <div className="flex items-center py-2.5 border-b border-border gap-3 text-sm">
          <Mail size={17} className="text-muted-foreground shrink-0" />
          <span className="text-muted-foreground w-20">Email</span>
          <span className="text-foreground font-medium ml-auto text-right break-all">{employee.email}</span>
        </div>
        <div className="flex items-center py-2.5 border-b border-border gap-3 text-sm">
          <Phone size={17} className="text-muted-foreground shrink-0" />
          <span className="text-muted-foreground w-20">Phone</span>
          <span className="text-foreground font-medium ml-auto text-right">{employee.phone}</span>
        </div>
        <div className="flex items-center py-2.5 border-b border-border gap-3 text-sm">
          <Calendar size={17} className="text-muted-foreground shrink-0" />
          <span className="text-muted-foreground w-20">Joining Date</span>
          <span className="text-foreground font-medium ml-auto text-right">{formatDate(employee.joined)}</span>
        </div>
      </div>

      <p className="text-sm font-bold text-foreground mb-3">Skills</p>
      <div className="flex flex-wrap gap-2 mb-6">
        {employee.technologies.map((sk) => (
          <span key={sk} className="px-3 py-1 bg-primary/10 text-primary rounded-full text-xs font-medium">
            {sk}
          </span>
        ))}
      </div>

      <div className="mt-auto flex flex-col gap-2">
        <Button
          variant="outline"
          className="flex items-center gap-2 w-full"
          onClick={() => onEdit(employee)}
        >
          <Edit size={14} />
          Edit Profile
        </Button>
        <Button
          variant="ghost"
          className="flex items-center gap-2 w-full text-destructive hover:text-destructive hover:bg-destructive/10"
          onClick={() => onDelete(employee)}
        >
          <Trash2 size={14} />
          Delete Employee
        </Button>
      </div>
    </div>
  )
}
