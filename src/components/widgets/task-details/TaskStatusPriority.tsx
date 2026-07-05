import { Badge } from "@/components/ui/badge"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { statusStyles, priorityStyles } from "@/lib/tasks"
import type { TaskPriority } from "@/lib/tasks"
import type { ApiTask } from "@/lib/types"

interface TaskStatusPriorityProps {
  status: string
  priority: TaskPriority
  canUpdateStatus: boolean
  canUpdatePriorityAndNotes: boolean
  isStatusDisabled: boolean
  updatingTask: boolean
  allowedStatuses: string[]
  onUpdateField: (field: "status" | "priority", value: string) => void
}

export function TaskStatusPriority({
  status,
  priority,
  canUpdateStatus,
  canUpdatePriorityAndNotes,
  isStatusDisabled,
  updatingTask,
  allowedStatuses,
  onUpdateField,
}: TaskStatusPriorityProps) {
  return (
    <div className="grid grid-cols-2 gap-4">
      {/* Status */}
      <div className="rounded-xl border border-border bg-muted/30 p-3 flex flex-col gap-1.5">
        <span className="text-[10px] uppercase font-semibold text-muted-foreground tracking-wider">
          Status
        </span>
        {canUpdateStatus ? (
          <Select
            value={status}
            onValueChange={(newStatus) => { if (newStatus) onUpdateField("status", newStatus) }}
            disabled={isStatusDisabled}
          >
            <SelectTrigger className="h-7 w-full text-xs border-none bg-background shadow-none px-2 rounded-lg cursor-pointer">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {allowedStatuses.map((s) => (
                <SelectItem key={s} value={s}>
                  {statusStyles[s as ApiTask["status"]]?.label || s}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        ) : (
          <Badge
            variant="outline"
            className={`w-fit text-xs font-medium border-none px-2.5 py-0.5 ${statusStyles[status as ApiTask["status"]]?.classes || ""}`}
          >
            {statusStyles[status as ApiTask["status"]]?.label || status}
          </Badge>
        )}
      </div>

      {/* Priority */}
      <div className="rounded-xl border border-border bg-muted/30 p-3 flex flex-col gap-1.5">
        <span className="text-[10px] uppercase font-semibold text-muted-foreground tracking-wider">
          Priority
        </span>
        {canUpdatePriorityAndNotes ? (
          <Select
            value={priority}
            onValueChange={(newPriority) => { if (newPriority) onUpdateField("priority", newPriority) }}
            disabled={updatingTask}
          >
            <SelectTrigger className="h-7 w-full text-xs border-none bg-background shadow-none px-2 rounded-lg cursor-pointer">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="High">High</SelectItem>
              <SelectItem value="Medium">Medium</SelectItem>
              <SelectItem value="Low">Low</SelectItem>
            </SelectContent>
          </Select>
        ) : (
          <Badge
            variant="outline"
            className={`w-fit text-xs font-medium border-none px-2.5 py-0.5 ${priorityStyles[priority]?.classes || ""}`}
          >
            {priority}
          </Badge>
        )}
      </div>
    </div>
  )
}
