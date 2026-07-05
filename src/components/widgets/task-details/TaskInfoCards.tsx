import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Calendar, User } from "lucide-react"
import { formatDeadline } from "@/lib/tasks"

interface TaskInfoCardsProps {
  deadline: string | undefined
  isDeadlineMissed: boolean
  description: string
  assignedTo: string
  avatar: string
  role: string
  reportTo: string
}

export function TaskInfoCards({
  deadline,
  isDeadlineMissed,
  description,
  assignedTo,
  avatar,
  role,
  reportTo,
}: TaskInfoCardsProps) {
  const formattedDeadline = deadline ? formatDeadline(deadline) : "No deadline"

  return (
    <>
      {/* Date and Deadline */}
      <div className="flex items-center gap-3 rounded-xl border border-border bg-muted/30 p-3.5">
        <div className="size-8 rounded-lg bg-primary/10 text-primary flex items-center justify-center shrink-0">
          <Calendar className="size-4.5" />
        </div>
        <div className="flex flex-col">
          <span className="text-[10px] uppercase font-semibold text-muted-foreground tracking-wider">
            Deadline
          </span>
          <span className="text-sm font-medium text-foreground mt-0.5 flex items-center gap-1.5">
            {isDeadlineMissed && <span className="text-red-500 font-bold">⚠ Missed</span>}
            {formattedDeadline}
          </span>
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

      {/* Assignee & Reporter Row */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        {/* Assigned Person */}
        <div className="flex flex-col gap-2">
          <span className="text-[10px] uppercase font-semibold text-muted-foreground tracking-wider">
            Assigned Person
          </span>
          <div className="flex items-center gap-2.5 rounded-xl border border-border bg-muted/30 p-2.5">
            <Avatar className="size-8 border border-border shrink-0">
              <AvatarImage src={avatar} alt={assignedTo} />
              <AvatarFallback className="bg-primary/5 text-primary text-xs font-semibold">
                {assignedTo.charAt(0)}
              </AvatarFallback>
            </Avatar>
            <div className="flex flex-col min-w-0">
              <span className="text-xs font-semibold text-foreground leading-tight truncate">{assignedTo}</span>
              <span className="text-[10px] text-muted-foreground mt-0.5 truncate">{role}</span>
            </div>
          </div>
        </div>

        {/* Report To */}
        <div className="flex flex-col gap-2">
          <span className="text-[10px] uppercase font-semibold text-muted-foreground tracking-wider">
            Report To
          </span>
          <div className="flex items-center gap-2.5 rounded-xl border border-border bg-muted/30 p-2.5">
            <div className="size-8 rounded-full border border-border bg-muted flex items-center justify-center shrink-0">
              <User className="size-4 text-muted-foreground" />
            </div>
            <div className="flex flex-col min-w-0">
              <span className="text-xs font-semibold text-foreground leading-tight truncate">
                {reportTo || "—"}
              </span>
              <span className="text-[10px] text-muted-foreground mt-0.5 truncate">Supervisor</span>
            </div>
          </div>
        </div>
      </div>
    </>
  )
}
