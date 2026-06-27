"use client"

import { useState, useEffect } from "react"
import { useAuth } from "@/components/providers/auth-provider"
import { StatCard } from "@/components/widgets/StatCard"
import { ClipboardList, CheckCircle, Clock, FolderOpen } from "lucide-react"
import type { ApiEmployee } from "@/lib/types"
import type { ApiTask } from "@/lib/types"
import { EmployeeRecentTasks } from "./_components/EmployeeRecentTasks"

export default function EmployeeDashboard() {
  const { profile, loading: authLoading } = useAuth()
  const [employee, setEmployee] = useState<ApiEmployee | null>(null)
  const [tasks, setTasks] = useState<ApiTask[]>([])
  const [loadingData, setLoadingData] = useState(true)
  const [error, setError] = useState("")

  const isLoading = authLoading || (profile?.role === "employee" && loadingData)

  useEffect(() => {
    if (authLoading) return
    if (!profile || profile.role !== "employee") {
      return
    }

    let cancelled = false
    const fetchData = async () => {
      Promise.resolve().then(() => {
        if (!cancelled) setLoadingData(true)
      })

      try {
        const [empRes, tasksRes] = await Promise.all([
          fetch(`/api/employees/${profile.id}`),
          fetch("/api/tasks"),
        ])

        if (cancelled) return

        if (!empRes.ok) throw new Error("Failed to fetch employee profile")
        const empData = await empRes.json()
        setEmployee(empData.employee)

        if (tasksRes.ok) {
          const tasksData = await tasksRes.json()
          const allTasks: ApiTask[] = tasksData.data || []
          // Only show tasks assigned to this employee
          setTasks(allTasks.filter((t) => t.assignedToId === profile.id))
        }
      } catch (err) {
        if (!cancelled) {
          setError(err instanceof Error ? err.message : "Failed to load data")
        }
      } finally {
        if (!cancelled) {
          setLoadingData(false)
        }
      }
    }

    fetchData()
    return () => {
      cancelled = true
    }
  }, [authLoading, profile])

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-20">
        <p className="text-muted-foreground">Loading your dashboard…</p>
      </div>
    )
  }

  if (error) {
    return (
      <div className="flex items-center justify-center py-20">
        <p className="text-destructive">{error}</p>
      </div>
    )
  }

  const totalTasks = tasks.length
  const completedTasks = tasks.filter((t) => t.status === "completed").length
  const pendingTasks = tasks.filter((t) => t.status === "pending" || t.status === "in-progress").length
  const completionRate = totalTasks > 0 ? Math.round((completedTasks / totalTasks) * 100) : 0

  return (
    <>
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">
            Welcome back, {employee?.name ?? profile?.name ?? "Employee"}
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            {employee?.role ?? "Employee"} · {employee?.team ?? ""}
          </p>
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard
          title="My Tasks"
          value={String(totalTasks)}
          change={`${pendingTasks} in progress or pending`}
          icon={ClipboardList}
          iconColor="text-emerald-600 dark:text-emerald-400"
          iconBg="bg-emerald-100/50 dark:bg-emerald-900/20"
        />
        <StatCard
          title="Completion Rate"
          value={`${completionRate}%`}
          change={`${completedTasks} of ${totalTasks} tasks done`}
          icon={CheckCircle}
          iconColor="text-blue-600 dark:text-blue-400"
          iconBg="bg-blue-100/50 dark:bg-blue-900/20"
        />
        <StatCard
          title="Pending Tasks"
          value={String(pendingTasks)}
          change="Awaiting completion"
          icon={Clock}
          iconColor="text-amber-600 dark:text-amber-400"
          iconBg="bg-amber-100/50 dark:bg-amber-900/20"
        />
        <StatCard
          title="Active Projects"
          value={String(employee?.activeProjects ?? 0)}
          change={`Progress: ${employee?.progress ?? 0}%`}
          icon={FolderOpen}
          iconColor="text-indigo-600 dark:text-indigo-400"
          iconBg="bg-indigo-100/50 dark:bg-indigo-900/20"
        />
      </div>

      <EmployeeRecentTasks tasks={tasks} />
    </>
  )
}
