"use client"

import { SlidePanel } from "./SlidePanel"
import { Badge } from "@/components/ui/badge"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Calendar, FileText } from "lucide-react"
import { statusStyles, priorityStyles, formatDeadline } from "@/lib/tasks"
import type { ApiTask } from "@/lib/types"
import type { Task } from "@/lib/tasks"

interface TaskDetailsPanelProps {
  task: ApiTask | Task | null
  open: boolean
  onClose: () => void
}

export function TaskDetailsPanel({ task, open, onClose }: TaskDetailsPanelProps) {
  if (!task) return null

  // Ensure default fallback values for optional/missing fields
  const title = task.title || "Untitled Task"
  const description = task.description || "No description provided."
  const assignedTo = task.assignedTo || "Unassigned"
  const role = task.role || "Member"
  const avatar = task.avatar || ""
  const deadline = task.deadline ? formatDeadline(task.deadline) : "No deadline"
  const status = task.status || "pending"
  const priority = task.priority || "Medium"
  const notes = task.notes || ""

  return (
    <SlidePanel open={open} onClose={onClose} title="Task Details" width="sm:w-[450px]">
      <div className="flex flex-col gap-6 h-full pb-8">
        {/* Task Title */}
        <div>
          <h2 className="text-xl font-bold text-foreground tracking-tight leading-snug break-words">
            {title}
          </h2>
        </div>

        {/* Status & Priority Row */}
        <div className="grid grid-cols-2 gap-4">
          <div className="rounded-xl border border-border bg-muted/30 p-3 flex flex-col gap-1.5">
            <span className="text-[10px] uppercase font-semibold text-muted-foreground tracking-wider">
              Status
            </span>
            <Badge
              variant="outline"
              className={`w-fit text-xs font-medium border-none px-2.5 py-0.5 ${statusStyles[status]?.classes || ""}`}
            >
              {statusStyles[status]?.label || status}
            </Badge>
          </div>

          <div className="rounded-xl border border-border bg-muted/30 p-3 flex flex-col gap-1.5">
            <span className="text-[10px] uppercase font-semibold text-muted-foreground tracking-wider">
              Priority
            </span>
            <Badge
              variant="outline"
              className={`w-fit text-xs font-medium border-none px-2.5 py-0.5 ${priorityStyles[priority]?.classes || ""}`}
            >
              {priority}
            </Badge>
          </div>
        </div>

        {/* Date and Deadline */}
        <div className="flex items-center gap-3 rounded-xl border border-border bg-muted/30 p-3.5">
          <div className="size-8 rounded-lg bg-primary/10 text-primary flex items-center justify-center shrink-0">
            <Calendar className="size-4.5" />
          </div>
          <div className="flex flex-col">
            <span className="text-[10px] uppercase font-semibold text-muted-foreground tracking-wider">
              Deadline
            </span>
            <span className="text-sm font-medium text-foreground mt-0.5">{deadline}</span>
          </div>
        </div>

        {/* Task Description */}
        <div className="flex flex-col gap-2">
          <span className="text-[10px] uppercase font-semibold text-muted-foreground tracking-wider">
            Description
          </span>
          <div className="rounded-xl border border-border bg-card p-4 text-sm text-muted-foreground leading-relaxed whitespace-pre-wrap break-words">
            {description}
          </div>
        </div>

        {/* Assignee Information */}
        <div className="flex flex-col gap-2">
          <span className="text-[10px] uppercase font-semibold text-muted-foreground tracking-wider">
            Assigned Person
          </span>
          <div className="flex items-center gap-3.5 rounded-xl border border-border bg-muted/30 p-3.5">
            <Avatar className="size-10 border border-border">
              <AvatarImage src={avatar} alt={assignedTo} />
              <AvatarFallback className="bg-primary/5 text-primary text-sm font-semibold">
                {assignedTo.charAt(0)}
              </AvatarFallback>
            </Avatar>
            <div className="flex flex-col">
              <span className="text-sm font-semibold text-foreground leading-tight">{assignedTo}</span>
              <span className="text-xs text-muted-foreground mt-0.5">{role}</span>
            </div>
          </div>
        </div>

        {/* Task Notes */}
        <div className="flex flex-col gap-2">
          <span className="text-[10px] uppercase font-semibold text-muted-foreground tracking-wider">
            Task Notes
          </span>
          {notes ? (
            <div className="flex gap-2 rounded-xl border border-border bg-amber-500/5 dark:bg-amber-500/10 p-4 border-amber-500/20 text-sm text-foreground">
              <FileText className="size-5 text-amber-500 shrink-0 mt-0.5" />
              <p className="leading-relaxed whitespace-pre-wrap break-words">{notes}</p>
            </div>
          ) : (
            <div className="rounded-xl border border-dashed border-border bg-muted/5 p-4 text-xs text-muted-foreground italic">
              No additional notes provided for this task.
            </div>
          )}
        </div>
      </div>
    </SlidePanel>
  )
}
