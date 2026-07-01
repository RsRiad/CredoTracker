"use client"

import { useState, useMemo } from "react"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { Pagination } from "@/components/widgets/Pagination"
import { Task, statusStyles, priorityStyles, formatDeadline } from "@/lib/tasks"
import { CheckCircle, Clock, ChevronRight } from "lucide-react"
import { TaskDetailsPanel } from "@/components/widgets"

interface InternTasksProps {
  tasks: Task[]
  onUpdateStatus: (taskId: string, status: Task["status"]) => void
}

const tabs = [
  { id: "all", label: "All Tasks" },
  { id: "pending", label: "Pending" },
  { id: "in-progress", label: "In Progress" },
  { id: "completed", label: "Completed" },
  { id: "missed", label: "Missed" },
] as const

const ITEMS_PER_PAGE = 5

export function InternTasks({ tasks, onUpdateStatus }: InternTasksProps) {
  const [activeTab, setActiveTab] = useState("all")
  const [currentPage, setCurrentPage] = useState(1)
  const [selectedTask, setSelectedTask] = useState<Task | null>(null)

  const counts = useMemo(() => {
    const c: Record<string, number> = { all: tasks.length }
    for (const t of tasks) {
      c[t.status] = (c[t.status] || 0) + 1
    }
    return c
  }, [tasks])

  const filtered = useMemo(() => {
    if (activeTab === "all") return tasks
    return tasks.filter((t) => t.status === activeTab)
  }, [tasks, activeTab])

  const totalPages = Math.ceil(filtered.length / ITEMS_PER_PAGE)
  const paginated = filtered.slice(
    (currentPage - 1) * ITEMS_PER_PAGE,
    currentPage * ITEMS_PER_PAGE
  )

  const handleStatusChange = (taskId: string, value: string) => {
    if (value !== "pending" && value !== "in-progress" && value !== "completed" && value !== "missed") return
    onUpdateStatus(taskId, value)
  }

  return (
    <div className="rounded-xl bg-card ring-1 ring-foreground/5">
      <div className="p-4 pb-0">
        <h2 className="text-lg font-semibold text-foreground mb-3">My Tasks</h2>
        <div className="flex gap-2 overflow-x-auto pb-2 scrollbar-hide">
          {tabs.map((tab) => (
            <Button
              key={tab.id}
              variant={activeTab === tab.id ? "default" : "outline"}
              className={`flex-shrink-0 rounded-full px-4 ${
                activeTab === tab.id
                  ? "bg-primary text-primary-foreground hover:bg-primary/90"
                  : ""
              }`}
              onClick={() => {
                setActiveTab(tab.id)
                setCurrentPage(1)
              }}
            >
              {tab.label}
              <Badge
                variant="secondary"
                className={`ml-2 rounded-full px-1.5 py-0.5 text-xs ${
                  activeTab === tab.id
                    ? "bg-white/20 text-white dark:bg-black/20 dark:text-white"
                    : ""
                }`}
              >
                {counts[tab.id] ?? 0}
              </Badge>
            </Button>
          ))}
        </div>
      </div>

      {/* Desktop table */}
      <div className="hidden md:block">
        <Table>
          <TableHeader>
            <TableRow className="border-b border-border">
              <TableHead className="w-12">#</TableHead>
              <TableHead>Task Title</TableHead>
              <TableHead className="w-[200px]">Description</TableHead>
              <TableHead>Priority</TableHead>
              <TableHead>Deadline</TableHead>
              <TableHead>Status</TableHead>
              <TableHead className="text-right">Action</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {paginated.length === 0 ? (
              <TableRow>
                <TableCell colSpan={7} className="py-12 text-center text-muted-foreground">
                  No tasks in this category
                </TableCell>
              </TableRow>
            ) : (
              paginated.map((task, index) => (
                <TableRow
                  key={task.id}
                  className="border-b border-border hover:bg-muted/50 transition-colors cursor-pointer"
                  onClick={() => setSelectedTask(task)}
                >
                  <TableCell className="py-4 text-muted-foreground">
                    {(currentPage - 1) * ITEMS_PER_PAGE + index + 1}
                  </TableCell>
                  <TableCell className="py-4 font-medium max-w-[200px] truncate">{task.title}</TableCell>
                  <TableCell className="py-4 max-w-[200px] text-sm text-muted-foreground truncate">
                    {task.description}
                  </TableCell>
                  <TableCell className="py-4">
                    <Badge variant="outline" className={`border-none ${priorityStyles[task.priority].classes}`}>
                      {task.priority}
                    </Badge>
                  </TableCell>
                  <TableCell className="py-4 text-muted-foreground">
                    <div className="flex items-center gap-1">
                      {task.status === "missed" && <span className="text-red-500">⚠</span>}
                      {formatDeadline(task.deadline)}
                    </div>
                  </TableCell>
                  <TableCell className="py-4">
                    <Badge variant="outline" className={`border-none ${statusStyles[task.status].classes}`}>
                      {statusStyles[task.status].label}
                    </Badge>
                  </TableCell>
                  <TableCell className="py-4 text-right">
                    <div onClick={(e) => e.stopPropagation()} className="inline-block">
                      {task.status !== "completed" && task.status !== "missed" ? (
                        <Select
                          value={task.status}
                          onValueChange={(v) => { if (v) handleStatusChange(task.id, v) }}
                        >
                          <SelectTrigger className="h-8 w-auto min-w-[110px]">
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
                      ) : (
                        <span className="text-sm text-muted-foreground">
                          {task.status === "completed" ? "Done" : "Overdue"}
                        </span>
                      )}
                    </div>
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </div>

      {/* Mobile cards */}
      <div className="md:hidden divide-y divide-border">
        {paginated.length === 0 ? (
          <div className="p-8 text-center text-muted-foreground text-sm">
            No tasks in this category
          </div>
        ) : (
          paginated.map((task) => (
            <div
              key={task.id}
              className="p-4 space-y-3 cursor-pointer hover:bg-muted/40 transition-colors"
              onClick={() => setSelectedTask(task)}
            >
              <div className="flex justify-between items-start">
                <h3 className="font-medium text-sm">{task.title}</h3>
                <Badge variant="outline" className={`border-none shrink-0 ${statusStyles[task.status].classes}`}>
                  {statusStyles[task.status].label}
                </Badge>
              </div>

              <p className="text-xs text-muted-foreground line-clamp-2">{task.description}</p>

              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Badge variant="outline" className={`border-none text-xs ${priorityStyles[task.priority].classes}`}>
                    {task.priority}
                  </Badge>
                  <span className="text-xs text-muted-foreground">{formatDeadline(task.deadline)}</span>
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
          ))
        )}
      </div>

      {totalPages > 1 && (
        <Pagination
          currentPage={currentPage}
          totalPages={totalPages}
          onPageChange={setCurrentPage}
        />
      )}

      <TaskDetailsPanel
        task={selectedTask}
        open={selectedTask !== null}
        onClose={() => setSelectedTask(null)}
      />
    </div>
  )
}
