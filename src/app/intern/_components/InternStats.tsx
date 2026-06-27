"use client"

import { ClipboardList, CheckCircle, Clock, AlertTriangle } from "lucide-react"
import type { Task } from "@/lib/tasks"

interface InternStatsProps {
  tasks: Task[]
  internName: string
}

export function InternStats({ tasks, internName }: InternStatsProps) {
  const total = tasks.length
  const completed = tasks.filter((t) => t.status === "completed").length
  const pending = tasks.filter((t) => t.status === "pending").length
  const missed = tasks.filter((t) => t.status === "missed").length
  const inProgress = tasks.filter((t) => t.status === "in-progress").length

  const stats = [
    {
      title: "Total Tasks",
      value: total,
      subtitle: "All assigned tasks",
      icon: ClipboardList,
      iconColor: "text-primary",
      iconBg: "bg-primary/10",
    },
    {
      title: "In Progress",
      value: inProgress,
      subtitle: "Currently working on",
      icon: Clock,
      iconColor: "text-blue-500",
      iconBg: "bg-blue-50 dark:bg-blue-950",
    },
    {
      title: "Completed",
      value: completed,
      subtitle: `${total > 0 ? Math.round((completed / total) * 100) : 0}% completion rate`,
      icon: CheckCircle,
      iconColor: "text-emerald-500",
      iconBg: "bg-emerald-50 dark:bg-emerald-950",
    },
    {
      title: "Missed",
      value: missed,
      subtitle: "Past deadline",
      icon: AlertTriangle,
      iconColor: "text-red-500",
      iconBg: "bg-red-50 dark:bg-red-950",
    },
  ]

  return (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
      {stats.map((stat) => (
        <div
          key={stat.title}
          className="rounded-xl bg-card p-5 ring-1 ring-foreground/5 transition-all hover:shadow-md"
        >
          <div className="flex items-start justify-between">
            <div className="space-y-2">
              <p className="text-sm font-medium text-muted-foreground">{stat.title}</p>
              <p className="text-2xl font-bold tracking-tight text-foreground">{stat.value}</p>
              <p className="text-sm text-muted-foreground">{stat.subtitle}</p>
            </div>
            <div className={`flex size-11 items-center justify-center rounded-xl ${stat.iconBg}`}>
              <stat.icon className={`size-5 ${stat.iconColor}`} />
            </div>
          </div>
        </div>
      ))}
    </div>
  )
}
