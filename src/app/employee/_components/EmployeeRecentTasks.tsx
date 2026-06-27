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
import type { ApiTask } from "@/lib/types"
import { statusStyles, priorityStyles, formatDeadline } from "@/lib/tasks"

interface EmployeeRecentTasksProps {
  tasks: ApiTask[]
}

export function EmployeeRecentTasks({ tasks }: EmployeeRecentTasksProps) {
  const recent = tasks.slice(0, 8)

  if (recent.length === 0) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>My Tasks</CardTitle>
        </CardHeader>
        <CardContent>
          <p className="py-8 text-center text-sm text-muted-foreground">
            No tasks assigned to you yet.
          </p>
        </CardContent>
      </Card>
    )
  }

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <CardTitle>My Tasks</CardTitle>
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
              <TableRow className="bg-muted/50">
                <TableHead className="pl-5 text-xs font-medium text-muted-foreground uppercase tracking-wider">
                  Task
                </TableHead>
                <TableHead className="text-xs font-medium text-muted-foreground uppercase tracking-wider">
                  Priority
                </TableHead>
                <TableHead className="text-xs font-medium text-muted-foreground uppercase tracking-wider">
                  Deadline
                </TableHead>
                <TableHead className="pr-5 text-xs font-medium text-muted-foreground uppercase tracking-wider">
                  Status
                </TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {recent.map((task) => (
                <TableRow key={task.id}>
                  <TableCell className="pl-5">
                    <p className="font-medium text-foreground">{task.title}</p>
                    {task.description && (
                      <p className="mt-0.5 text-xs text-muted-foreground line-clamp-1">
                        {task.description}
                      </p>
                    )}
                  </TableCell>
                  <TableCell>
                    <Badge
                      variant="outline"
                      className={`text-xs font-medium border-none ${priorityStyles[task.priority].classes}`}
                    >
                      {task.priority}
                    </Badge>
                  </TableCell>
                  <TableCell className="text-muted-foreground text-sm">
                    {formatDeadline(task.deadline)}
                  </TableCell>
                  <TableCell className="pr-5">
                    <Badge
                      variant="outline"
                      className={`text-xs font-medium border-none ${statusStyles[task.status].classes}`}
                    >
                      {statusStyles[task.status].label}
                    </Badge>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>

        {/* Mobile cards */}
        <div className="divide-y md:hidden">
          {recent.map((task) => (
            <div key={task.id} className="px-4 py-3.5 space-y-2">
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
                <Badge
                  variant="outline"
                  className={`text-xs font-medium border-none ${priorityStyles[task.priority].classes}`}
                >
                  {task.priority}
                </Badge>
                <span>{formatDeadline(task.deadline)}</span>
              </div>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  )
}
