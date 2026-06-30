"use client"

import type { Employee } from "@/lib/employees"
import { formatDate, getDotColor } from "@/lib/format-utils"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Button } from "@/components/ui/button"
import { Eye, Edit, Copy, Calendar } from "lucide-react"

interface Props {
  employee: Employee
  onView: (employee: Employee) => void
  onAssignTask: (employee: Employee) => void
}

export function EmployeeCard({ employee, onView, onAssignTask }: Props) {
  return (
    <div className="bg-card text-card-foreground border border-border rounded-2xl p-5 flex flex-col items-stretch relative cursor-default shadow-sm hover:shadow-md transition-shadow duration-200">
      <div className="flex justify-end items-center">
        <div>
          <div className="absolute top-4.5 right-12 text-sm font-semibold text-muted-foreground">
            {employee.status}
          </div>
          <div
            className={`absolute top-5.5 right-5.5 w-3 h-3 rounded-full ${getDotColor(employee.status)}`}
          />
        </div>
      </div>
      <div className="flex justify-center mb-3 mt-1">
        <Avatar className="h-[72px] w-[72px]">
          <AvatarImage src={employee.avatar} alt={employee.name} />
          <AvatarFallback>{employee.name.charAt(0)}</AvatarFallback>
        </Avatar>
      </div>

      <div className="text-center mb-4 flex flex-col items-center">
        <p className="text-lg font-bold text-foreground">{employee.name}</p>
        <p className="text-sm text-muted-foreground mt-0.5">{employee.role}</p>
        <div className="flex items-center gap-1.5 mt-2">
          <span className="text-xs text-muted-foreground truncate">{employee.email}</span>
          <button
            onClick={() => navigator.clipboard.writeText(employee.email)}
            className="shrink-0 text-muted-foreground/50 hover:text-muted-foreground transition-colors"
            title="Copy email"
          >
            <Copy size={12} />
          </button>
        </div>
        <div className="flex items-center gap-1 text-xs text-muted-foreground mt-2">
          <Calendar size={12} className="shrink-0" />
          <span>Joined: {formatDate(employee.joined)}</span>
        </div>
      </div>

      <div className="mt-auto mb-4">
        <div className="flex justify-between items-center mb-1.5 text-xs">
          <span className="font-semibold text-muted-foreground">Task Completion</span>
          <span className="font-bold text-foreground">{employee.progress}%</span>
        </div>
        <div className="h-2 w-full bg-muted rounded-full overflow-hidden">
          <div
            className="h-full bg-primary rounded-full transition-all duration-300"
            style={{ width: `${employee.progress}%` }}
          />
        </div>
      </div>

      <div className="flex gap-2">
        <Button
          variant="outline"
          size="lg"
          className="flex-1 border-primary text-primary hover:bg-primary/10"
          onClick={() => onView(employee)}
        >
          <Eye size={14} />
          View Profile
        </Button>
        <Button
          size="lg"
          className="flex-1 bg-primary text-primary-foreground hover:bg-primary/90"
          onClick={() => onAssignTask(employee)}
        >
          <Edit size={14} />
          Assign Task
        </Button>
      </div>
    </div>
  )
}
