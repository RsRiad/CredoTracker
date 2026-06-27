import type { TaskPriority, TaskStatus } from "@/lib/tasks"

export const priorities: { value: TaskPriority; label: string; dot: string }[] = [
  { value: "High", label: "High", dot: "bg-red-500" },
  { value: "Medium", label: "Medium", dot: "bg-amber-500" },
  { value: "Low", label: "Low", dot: "bg-emerald-500" },
]

export const statuses: { value: TaskStatus; label: string; dot: string }[] = [
  { value: "pending", label: "Pending", dot: "bg-yellow-500" },
  { value: "in-progress", label: "In Progress", dot: "bg-blue-500" },
  { value: "completed", label: "Completed", dot: "bg-emerald-500" },
  { value: "missed", label: "Missed", dot: "bg-red-500" },
]
