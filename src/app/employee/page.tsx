"use client"

import { useState, useEffect } from "react"
import { useAuth } from "@/components/providers/auth-provider"
import { StatCard } from "@/components/widgets/StatCard"
import { ClipboardList, CheckCircle, Clock, FolderOpen, ChevronRight } from "lucide-react"
import type { ApiEmployee } from "@/lib/types"
import type { ApiTask } from "@/lib/types"
import { EmployeeRecentTasks } from "./_components/EmployeeRecentTasks"
import { EmployeeProfile } from "./_components/EmployeeProfile"
import { toast } from "sonner"
import Link from "next/link"
import { SkeletonEmployeeDashboard } from "@/components/widgets/Skeletons"

export default function EmployeeDashboard() {
  const { profile, loading: authLoading } = useAuth()
  const [employee, setEmployee] = useState<ApiEmployee | null>(() => {
    if (typeof window !== "undefined") {
      const cached = localStorage.getItem("cached_employee")
      if (cached) {
        try { return JSON.parse(cached) } catch {}
      }
    }
    return null
  })
  const [tasks, setTasks] = useState<ApiTask[]>(() => {
    if (typeof window !== "undefined") {
      const cached = localStorage.getItem("cached_employee_tasks")
      if (cached) {
        try { return JSON.parse(cached) } catch {}
      }
    }
    return []
  })
  const [loadingData, setLoadingData] = useState(() => {
    if (typeof window !== "undefined") {
      const cached = localStorage.getItem("cached_employee")
      if (cached) return false
    }
    return true
  })
  const [error, setError] = useState("")

  const isLoading = authLoading || (profile?.role === "employee" && loadingData)

  const handleUpdateStatus = async (taskId: string, status: ApiTask["status"]) => {
    try {
      const res = await fetch(`/api/tasks/${taskId}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status }),
      })
      if (!res.ok) throw new Error("Failed to update task status")
      setTasks((prev) => {
        const updated = prev.map((t) => (t.id === taskId ? { ...t, status } : t))
        localStorage.setItem("cached_employee_tasks", JSON.stringify(updated))
        return updated
      })
      toast.success("Task status updated")
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed to update task status")
    }
  }

  useEffect(() => {
    if (authLoading) return
    if (!profile || profile.role !== "employee") {
      return
    }

    let cancelled = false
    const fetchData = async () => {
      if (!employee || tasks.length === 0) {
        setLoadingData(true)
      }

      try {
        const [empRes, tasksRes] = await Promise.all([
          fetch(`/api/employees/${profile.id}`),
          fetch("/api/tasks"),
        ])

        if (cancelled) return

        if (!empRes.ok) throw new Error("Failed to fetch employee profile")
        const empData = await empRes.json()
        setEmployee(empData.employee)
        localStorage.setItem("cached_employee", JSON.stringify(empData.employee))

        if (tasksRes.ok) {
          const tasksData = await tasksRes.json()
          const allTasks: ApiTask[] = tasksData.data || []
          // Only show tasks assigned to this employee
          const filtered = allTasks.filter((t) => t.assignedToId === profile.id)
          setTasks(filtered)
          localStorage.setItem("cached_employee_tasks", JSON.stringify(filtered))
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
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [authLoading, profile])

  if (isLoading) {
    return <SkeletonEmployeeDashboard />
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

      {/* Daily Work Log CTA Section */}
      <div className="rounded-2xl border border-border bg-card p-5 shadow-sm flex flex-col sm:flex-row items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <div className="size-12 rounded-xl bg-primary/10 text-primary flex items-center justify-center shrink-0">
            <ClipboardList className="size-6" />
          </div>
          <div>
            <h3 className="font-semibold text-base">Daily Work Log / Activity Journal</h3>
            <p className="text-sm text-muted-foreground">
              Maintain transparency and record the work you completed today. Edit or update anytime before 11:59 PM.
            </p>
          </div>
        </div>
        <Link href="/employee/work-logs" className="w-full sm:w-auto shrink-0">
          <button className="w-full sm:w-auto h-10 px-4 rounded-xl bg-primary hover:bg-primary/95 text-primary-foreground text-sm font-semibold tracking-tight transition-colors flex items-center justify-center gap-2 cursor-pointer">
            Go to Work Log
            <ChevronRight className="size-4" />
          </button>
        </Link>
      </div>

      <div className="grid gap-6 lg:grid-cols-10 items-start">
        <div className="lg:col-span-6">
          <EmployeeRecentTasks tasks={tasks} onUpdateStatus={handleUpdateStatus} />
        </div>
        <div className="lg:col-span-4">
          {employee && (
            <EmployeeProfile
              employee={employee}
              onUpdate={(updated) => setEmployee(updated)}
            />
          )}
        </div>
      </div>
    </>
  )
}
