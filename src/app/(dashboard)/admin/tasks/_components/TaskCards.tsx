"use client"

import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Edit, Trash2 } from "lucide-react"
import { Task, statusStyles, formatDeadline } from "@/lib/tasks"
import { RoleBadge } from "@/components/widgets/RoleBadge"

interface TaskCardsProps {
  tasks: Task[]
  onEdit: (task: Task) => void
  onDelete: (task: Task) => void
}

export function TaskCards({ tasks, onEdit, onDelete }: TaskCardsProps) {
  return (
    <div className="md:hidden divide-y divide-border">
      {tasks.map((task) => (
        <div key={task.id} className="p-4 space-y-3">
          <div className="flex justify-between items-start">
            <div className="space-y-1">
              <h3 className="font-medium">{task.title}</h3>
              <p className="text-sm text-muted-foreground line-clamp-2">{task.description}</p>
            </div>
            <Badge variant="outline" className={`border-none shrink-0 ${statusStyles[task.status].classes}`}>
              {statusStyles[task.status].label}
            </Badge>
          </div>

          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Avatar className="h-6 w-6">
                <AvatarImage src={task.avatar} alt={task.assignedTo} />
                <AvatarFallback>{task.assignedTo.charAt(0)}</AvatarFallback>
              </Avatar>
              <span className="text-sm font-medium">{task.assignedTo}</span>
            </div>
            <span className="text-xs text-muted-foreground">{formatDeadline(task.deadline)}</span>
          </div>

          {task.reportTo && (
            <div className="text-xs text-muted-foreground">
              Report To: <span className="font-medium text-foreground">{task.reportTo}</span>
            </div>
          )}

          <div className="flex items-center justify-between">
            <div className="flex gap-2">
              <Badge variant="outline" className="border-none bg-muted text-muted-foreground">
                {task.priority}
              </Badge>
              <RoleBadge role={task.role} />
            </div>
            <div className="flex items-center gap-1">
              <Button
                variant="ghost"
                size="icon"
                className="h-7 w-7 text-primary hover:bg-primary/10"
                onClick={() => onEdit(task)}
              >
                <Edit className="h-3.5 w-3.5" />
              </Button>
              <Button
                variant="ghost"
                size="icon"
                className="h-7 w-7 text-destructive hover:bg-destructive/10"
                onClick={() => onDelete(task)}
              >
                <Trash2 className="h-3.5 w-3.5" />
              </Button>
            </div>
          </div>
        </div>
      ))}
    </div>
  )
}
