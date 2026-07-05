"use client"

import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { Badge } from "@/components/ui/badge"
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { useState } from "react"
import { CheckCircle, Clock } from "lucide-react"
import type { ApiTask } from "@/lib/types"
import { statusStyles, priorityStyles, formatDeadline } from "@/lib/tasks"
import { TaskDetailsPanel } from "@/components/widgets"
import { useAuth } from "@/components/providers/auth-provider"

interface EmployeeRecentTasksProps {
  tasks: ApiTask[]
  onUpdateStatus: (taskId: string, status: ApiTask["status"]) => void
  title?: string
}

export function EmployeeRecentTasks({ tasks, onUpdateStatus, title = "My Tasks" }: EmployeeRecentTasksProps) {
  const { profile } = useAuth()
  const currentUserId = profile?.id
  const [selectedTask, setSelectedTask] = useState<ApiTask | null>(null)
  const recent = tasks.slice(0, 8)

  const handleStatusChange = (taskId: string, value: string) => {
    if (
      value !== "pending" &&
      value !== "in-progress" &&
      value !== "completed" &&
      value !== "missed" &&
      value !== "under-review"
    ) {
      return
    }
    onUpdateStatus(taskId, value as ApiTask["status"])
  }

  const getTaskStatusPermissions = (task: ApiTask) => {
    const isAssignee = task.assignedToId === currentUserId
    const isSupervisor = task.reportToId === currentUserId
    
    // Check if deadline is missed (deadline < now, and not completed)
    let isDeadlineMissed = false
    if (task.deadline) {
      const deadlineDate = new Date(task.deadline)
      isDeadlineMissed = deadlineDate < new Date() && task.status !== "completed"
    }

    // Determine if dropdown should be disabled
    let isDisabled = false
    if (isAssignee) {
      if (task.status === "under-review" || isDeadlineMissed) {
        isDisabled = true
      }
    }

    // Permitted status options based on role
    let options: Array<{ value: string; label: string; icon?: typeof Clock }> = []
    if (isSupervisor || profile?.role === "admin") {
      options = [
        { value: "pending", label: "Pending" },
        { value: "in-progress", label: "In Progress", icon: Clock },
        { value: "under-review", label: "Under Review" },
        { value: "completed", label: "Completed", icon: CheckCircle },
        { value: "missed", label: "Missed" },
      ]
    } else {
      // Assignee options
      options = [
        { value: "pending", label: "Pending" },
        { value: "in-progress", label: "In Progress", icon: Clock },
        { value: "under-review", label: "Under Review" },
      ]
    }

    return {
      isDisabled,
      options,
      isDeadlineMissed,
      isAssignee,
      isSupervisor,
    }
  }

  if (recent.length === 0) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>{title}</CardTitle>
        </CardHeader>
        <CardContent>
          <p className="py-8 text-center text-sm text-muted-foreground">
            No tasks found.
          </p>
        </CardContent>
      </Card>
    )
  }

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <CardTitle>{title}</CardTitle>
          <span className="text-xs text-muted-foreground">
            {tasks.length} total
          </span>
        </div>
      </CardHeader>
      <CardContent className="p-0">
        {/* Desktop table */}
        <div className="hidden md:block overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow className="border-b border-border">
                <TableHead className="pl-6 py-3 font-semibold text-xs text-muted-foreground">
                  Task
                </TableHead>
                <TableHead className="py-3 font-semibold text-xs text-muted-foreground">
                  Priority
                </TableHead>
                <TableHead className="py-3 font-semibold text-xs text-muted-foreground">
                  Deadline
                </TableHead>
                <TableHead className="py-3 font-semibold text-xs text-muted-foreground">
                  Status
                </TableHead>
                <TableHead className="pr-6 py-3 font-semibold text-xs text-muted-foreground text-right">
                  Action
                </TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {recent.map((task) => {
                const { isDisabled, options, isDeadlineMissed, isSupervisor } = getTaskStatusPermissions(task)
                const showDropdown = isSupervisor || profile?.role === "admin" || (task.status !== "completed" && task.status !== "missed")

                return (
                  <TableRow
                    key={task.id}
                    onClick={() => setSelectedTask(task)}
                    className="group border-b border-border hover:bg-muted/30 transition-colors cursor-pointer"
                  >
                    <TableCell className="pl-6 py-3.5 max-w-[220px]">
                      <div className="flex flex-col gap-0.5">
                        <span className="font-semibold text-sm text-foreground group-hover:text-primary transition-colors line-clamp-1">
                          {task.title}
                        </span>
                        <span className="text-xs text-muted-foreground line-clamp-1">
                          {task.description || "No description"}
                        </span>
                      </div>
                    </TableCell>
                    <TableCell className="py-3.5">
                      <Badge
                        variant="outline"
                        className={`text-xs font-medium border-none ${priorityStyles[task.priority].classes}`}
                      >
                        {task.priority}
                      </Badge>
                    </TableCell>
                    <TableCell className="py-3.5 text-xs text-muted-foreground">
                      {formatDeadline(task.deadline)}
                    </TableCell>
                    <TableCell className="py-3.5">
                      <Badge
                        variant="outline"
                        className={`text-xs font-medium border-none ${statusStyles[task.status].classes}`}
                      >
                        {statusStyles[task.status].label}
                      </Badge>
                    </TableCell>
                    <TableCell className="pr-6 py-3.5 text-right">
                      {showDropdown ? (
                        <div onClick={(e) => e.stopPropagation()} className="inline-block">
                          <Select
                            value={task.status}
                            onValueChange={(v) => { if (v) handleStatusChange(task.id, v) }}
                            disabled={isDisabled}
                          >
                            <SelectTrigger className="h-8 w-auto min-w-[110px] inline-flex cursor-pointer">
                              <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                              {options.map((opt) => (
                                <SelectItem key={opt.value} value={opt.value}>
                                  <span className="flex items-center gap-1.5 cursor-pointer">
                                    {opt.icon && <opt.icon className="size-3.5" />}
                                    {opt.label}
                                  </span>
                                </SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                        </div>
                      ) : (
                        <span className="text-sm text-muted-foreground">
                          {task.status === "completed" ? "Done" : isDeadlineMissed ? "Overdue" : statusStyles[task.status].label}
                        </span>
                      )}
                    </TableCell>
                  </TableRow>
                )
              })}
            </TableBody>
          </Table>
        </div>

        {/* Mobile cards */}
        <div className="divide-y md:hidden">
          {recent.map((task) => {
            const { isDisabled, options, isDeadlineMissed, isSupervisor } = getTaskStatusPermissions(task)
            const showDropdown = isSupervisor || profile?.role === "admin" || (task.status !== "completed" && task.status !== "missed")

            return (
              <div
                key={task.id}
                className="px-4 py-3.5 space-y-2.5 cursor-pointer hover:bg-muted/40 transition-colors"
                onClick={() => setSelectedTask(task)}
              >
                <div className="flex items-start justify-between gap-2">
                  <p className="text-sm font-medium leading-tight">{task.title}</p>
                  <Badge
                    variant="outline"
                    className={`shrink-0 text-xs font-medium border-none ${statusStyles[task.status].classes}`}
                  >
                    {statusStyles[task.status].label}
                  </Badge>
                </div>
                <div className="flex items-center justify-between text-xs text-muted-foreground">
                  <div className="flex items-center gap-2">
                    <Badge
                      variant="outline"
                      className={`text-xs font-medium border-none ${priorityStyles[task.priority].classes}`}
                    >
                      {task.priority}
                    </Badge>
                    <span>{formatDeadline(task.deadline)}</span>
                  </div>
                  <div onClick={(e) => e.stopPropagation()}>
                    {showDropdown ? (
                      <Select
                        value={task.status}
                        onValueChange={(v) => { if (v) handleStatusChange(task.id, v) }}
                        disabled={isDisabled}
                      >
                        <SelectTrigger className="h-7 w-auto min-w-[100px] gap-1 text-xs cursor-pointer">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          {options.map((opt) => (
                            <SelectItem key={opt.value} value={opt.value}>
                              <span className="flex items-center gap-1.5 cursor-pointer">
                                {opt.icon && <opt.icon className="size-3" />}
                                {opt.label}
                              </span>
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    ) : (
                      <span className="text-xs text-muted-foreground">
                        {task.status === "completed" ? "Done ✓" : isDeadlineMissed ? "Overdue" : statusStyles[task.status].label}
                      </span>
                    )}
                  </div>
                </div>
              </div>
            )
          })}
        </div>
      </CardContent>
      <TaskDetailsPanel
        task={selectedTask}
        open={selectedTask !== null}
        onClose={() => setSelectedTask(null)}
      />
    </Card>
  )
}
