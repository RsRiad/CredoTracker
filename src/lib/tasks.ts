import type { TaskFeedback } from "./types"

export type TaskStatus = "pending" | "in-progress" | "completed" | "missed" | "under-review"
export type TaskType = "Employee" | "Intern"
export type TaskPriority = "High" | "Medium" | "Low"

export interface Task {
  id: string
  title: string
  description: string
  assignedTo: string
  assignedToId?: string
  role: TaskType
  avatar: string
  deadline: string
  status: TaskStatus
  priority: TaskPriority
  notes?: string
  reportTo?: string
  reportToId?: string
  feedback?: TaskFeedback[]
}


export function formatDeadline(dateStr: string): string {
  try {
    const d = new Date(dateStr)
    if (isNaN(d.getTime())) return dateStr
    const day = d.getDate()
    const month = d.toLocaleDateString("en-US", { month: "long" }).toLowerCase()
    const time = d.toLocaleTimeString("en-US", {
      hour: "numeric",
      minute: "2-digit",
      hour12: true,
    })
    return `${day} ${month} | ${time}`
  } catch {
    return dateStr
  }
}

export const statusStyles: Record<TaskStatus, { label: string; classes: string }> = {
  pending: {
    label: "Pending",
    classes: "bg-yellow-50 text-yellow-700 dark:bg-yellow-950 dark:text-yellow-300",
  },
  "in-progress": {
    label: "In Progress",
    classes: "bg-blue-50 text-blue-700 dark:bg-blue-950 dark:text-blue-300",
  },
  "under-review": {
    label: "Under Review",
    classes: "bg-purple-50 text-purple-700 dark:bg-purple-950 dark:text-purple-300",
  },
  completed: {
    label: "Completed",
    classes: "bg-emerald-50 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300",
  },
  missed: {
    label: "Missed",
    classes: "bg-red-50 text-red-700 dark:bg-red-950 dark:text-red-300",
  },
}

export const priorityStyles: Record<TaskPriority, { classes: string }> = {
  High: {
    classes: "bg-red-50 text-red-700 dark:bg-red-950 dark:text-red-300",
  },
  Medium: {
    classes: "bg-yellow-50 text-yellow-700 dark:bg-yellow-950 dark:text-yellow-300",
  },
  Low: {
    classes: "bg-blue-50 text-blue-700 dark:bg-blue-950 dark:text-blue-300",
  },
}
