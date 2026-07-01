"use client"

import { useEffect, useState } from "react"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { formatDeadline } from "@/lib/tasks"
import type { ApiTask } from "@/lib/types"

const statusStyles: Record<string, { label: string; classes: string }> = {
  completed: {
    label: "Completed",
    classes: "bg-emerald-50 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300",
  },
  "in-progress": {
    label: "In Progress",
    classes: "bg-blue-50 text-blue-700 dark:bg-blue-950 dark:text-blue-300",
  },
  missed: {
    label: "Missed",
    classes: "bg-red-50 text-red-700 dark:bg-red-950 dark:text-red-300",
  },
  pending: {
    label: "Pending",
    classes: "bg-yellow-50 text-yellow-700 dark:bg-yellow-950 dark:text-yellow-300",
  },
}

export function RecentTasks() {
  const [tasks, setTasks] = useState<ApiTask[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetch("/api/tasks")
      .then((r) => r.json())
      .then((data) => {
        setTasks((data.data || []).slice(0, 5))
        setLoading(false)
      })
      .catch((err) => {
        console.error("Failed to fetch recent tasks:", err)
        setLoading(false)
      })
  }, [])

  if (loading) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Recent Tasks</CardTitle>
        </CardHeader>
        <CardContent className="p-6 text-center text-muted-foreground text-sm">
          Loading recent tasks...
        </CardContent>
      </Card>
    )
  }

  if (tasks.length === 0) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Recent Tasks</CardTitle>
        </CardHeader>
        <CardContent className="p-6 text-center text-muted-foreground text-sm">
          No recent tasks found.
        </CardContent>
      </Card>
    )
  }

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <CardTitle>Recent Tasks</CardTitle>
          <Button variant="ghost" size="sm" className="text-xs text-muted-foreground" render={<a href="/admin/tasks" />} nativeButton={false}>
            View All
          </Button>
        </div>
      </CardHeader>
      <CardContent className="p-0">
        <div className="hidden md:block">
          <Table>
            <TableHeader>
              <TableRow className="bg-muted/50">
                <TableHead className="pl-5 text-xs font-medium text-muted-foreground uppercase tracking-wider">Task Name</TableHead>
                <TableHead className="text-xs font-medium text-muted-foreground uppercase tracking-wider">Assigned To</TableHead>
                <TableHead className="text-xs font-medium text-muted-foreground uppercase tracking-wider">Deadline</TableHead>
                <TableHead className="text-xs font-medium text-muted-foreground uppercase tracking-wider">Status</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {tasks.map((task) => {
                const assignedName = task.assignedTo || "Unassigned"
                const assignedRole = task.role || ""
                const assignedAvatar = task.avatar || ""

                return (
                  <TableRow key={task.id}>
                    <TableCell className="pl-5 font-medium max-w-[250px] truncate">{task.title}</TableCell>
                    <TableCell>
                      <div className="flex items-center gap-3 py-1">
                        <Avatar className="size-8">
                          <AvatarImage src={assignedAvatar} alt={assignedName} />
                          <AvatarFallback>{assignedName.charAt(0)}</AvatarFallback>
                        </Avatar>
                        <div className="flex flex-col">
                          <span className="font-medium text-foreground">{assignedName}</span>
                          <span className="text-xs text-muted-foreground">{assignedRole}</span>
                        </div>
                      </div>
                    </TableCell>
                    <TableCell className="text-muted-foreground">{formatDeadline(task.deadline)}</TableCell>
                    <TableCell>
                      <Badge variant="outline" className={`text-xs font-medium border-none ${statusStyles[task.status]?.classes || ""}`}>
                        {statusStyles[task.status]?.label || task.status}
                      </Badge>
                    </TableCell>
                  </TableRow>
                )
              })}
            </TableBody>
          </Table>
        </div>

        <div className="divide-y md:hidden">
          {tasks.map((task) => {
            const assignedName = task.assignedTo || "Unassigned"
            const statusStyle = statusStyles[task.status] || { label: task.status, classes: "" }

            return (
              <div key={task.id} className="px-4 py-3.5 space-y-2.5">
                <div className="flex items-center justify-between">
                  <p className="text-sm font-medium">{task.title}</p>
                  <Badge variant="outline" className={`text-xs font-medium border-none ${statusStyle.classes}`}>
                    {statusStyle.label}
                  </Badge>
                </div>
                <div className="flex items-center justify-between text-xs text-muted-foreground">
                  <span>{assignedName}</span>
                  <span>{formatDeadline(task.deadline)}</span>
                </div>
              </div>
            )
          })}
        </div>
      </CardContent>
    </Card>
  )
}
