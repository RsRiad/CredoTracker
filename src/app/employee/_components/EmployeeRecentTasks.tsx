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

interface EmployeeRecentTasksProps {
  tasks: ApiTask[]
  onUpdateStatus: (taskId: string, status: ApiTask["status"]) => void
  title?: string
}

export function EmployeeRecentTasks({ tasks, onUpdateStatus, title = "My Tasks" }: EmployeeRecentTasksProps) {
  const [selectedTask, setSelectedTask] = useState<ApiTask | null>(null)
  const recent = tasks.slice(0, 8)

  const handleStatusChange = (taskId: string, value: string) => {
    if (value !== "pending" && value !== "in-progress" && value !== "completed" && value !== "missed") return
    onUpdateStatus(taskId, value)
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
        <div className="hidden md:block">
          <Table>
            <TableHeader>
              <TableRow className="border-b border-border">
                <TableHead className="pl-5 py-3 text-sm font-semibold text-foreground">Task</TableHead>
                <TableHead className="py-3 text-sm font-semibold text-foreground">Priority</TableHead>
                <TableHead className="py-3 text-sm font-semibold text-foreground">Deadline</TableHead>
                <TableHead className="py-3 text-sm font-semibold text-foreground">Status</TableHead>
                <TableHead className="pr-5 py-3 text-sm font-semibold text-foreground text-right">Action</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {recent.map((task) => (
                <TableRow
                  key={task.id}
                  className="border-b border-border hover:bg-muted/50 transition-colors cursor-pointer"
                  onClick={() => setSelectedTask(task)}
                >
                  <TableCell className="pl-5 py-4 max-w-[200px] lg:max-w-[320px] whitespace-normal">
                    <p className="font-medium text-foreground truncate">{task.title}</p>
                    {task.description && (
                      <p className="mt-0.5 text-xs text-muted-foreground line-clamp-1 break-words">
                        {task.description}
                      </p>
                    )}
                  </TableCell>
                  <TableCell className="py-4">
                    <Badge
                      variant="outline"
                      className={`text-xs font-medium border-none ${priorityStyles[task.priority].classes}`}
                    >
                      {task.priority}
                    </Badge>
                  </TableCell>
                  <TableCell className="py-4 text-muted-foreground text-sm">
                    {formatDeadline(task.deadline)}
                  </TableCell>
                  <TableCell className="py-4">
                    <Badge
                      variant="outline"
                      className={`text-xs font-medium border-none ${statusStyles[task.status].classes}`}
                    >
                      {statusStyles[task.status].label}
                    </Badge>
                  </TableCell>
                  <TableCell className="pr-5 py-4 text-right">
                    {task.status !== "completed" && task.status !== "missed" ? (
                      <div onClick={(e) => e.stopPropagation()} className="inline-block">
                        <Select
                          value={task.status}
                          onValueChange={(v) => { if (v) handleStatusChange(task.id, v) }}
                        >
                          <SelectTrigger className="h-8 w-auto min-w-[110px] inline-flex">
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="in-progress">
                              <span className="flex items-center gap-1.5">
                                <Clock className="size-3.5 text-blue-500" />
                                In Progress
                              </span>
                            </SelectItem>
                            <SelectItem value="completed">
                              <span className="flex items-center gap-1.5">
                                <CheckCircle className="size-3.5 text-emerald-500" />
                                Completed
                              </span>
                            </SelectItem>
                            {task.status === "in-progress" && (
                              <SelectItem value="pending">
                                <span className="flex items-center gap-1.5">Back to Pending</span>
                              </SelectItem>
                            )}
                          </SelectContent>
                        </Select>
                      </div>
                    ) : (
                      <span className="text-sm text-muted-foreground">
                        {task.status === "completed" ? "Done" : "Overdue"}
                      </span>
                    )}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>

        {/* Mobile cards */}
        <div className="divide-y md:hidden">
          {recent.map((task) => (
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
                  {task.status !== "completed" && task.status !== "missed" ? (
                    <Select
                      value={task.status}
                      onValueChange={(v) => { if (v) handleStatusChange(task.id, v) }}
                    >
                      <SelectTrigger className="h-7 w-auto min-w-[100px] gap-1 text-xs">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="in-progress">
                          <span className="flex items-center gap-1.5">
                            <Clock className="size-3 text-blue-500" />
                            In Progress
                          </span>
                        </SelectItem>
                        <SelectItem value="completed">
                          <span className="flex items-center gap-1.5">
                            <CheckCircle className="size-3 text-emerald-500" />
                            Completed
                          </span>
                        </SelectItem>
                        {task.status === "in-progress" && (
                          <SelectItem value="pending">
                            <span className="flex items-center gap-1.5">Back to Pending</span>
                          </SelectItem>
                        )}
                      </SelectContent>
                    </Select>
                  ) : (
                    <span className="text-xs text-muted-foreground">
                      {task.status === "completed" ? "Done ✓" : "Overdue"}
                    </span>
                  )}
                </div>
              </div>
            </div>
          ))}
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
