"use client"

import { useState } from "react"
import useSWR from "swr"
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

  // Fetch employee profile via SWR (conditional on auth)
  const { data: empData, mutate: mutateEmployee } = useSWR<{ employee: ApiEmployee }>(
    profile?.role === "employee" ? `/api/employees/${profile.id}` : null,
    { revalidateOnFocus: false }
  )

  // Fetch tasks via SWR (conditional on auth)
  const { data: tasksData, isLoading: tasksLoading, mutate: mutateTasks } = useSWR<{ data: ApiTask[] }>(
    profile?.role === "employee" ? "/api/tasks" : null,
    { revalidateOnFocus: false }
  )

  const employee = empData?.employee ?? null
  const allTasks = tasksData?.data || []
  // Only show tasks assigned to this employee
  const tasks = profile ? allTasks.filter((t) => t.assignedToId === profile.id) : []
  // Show tasks reporting to this employee
  const reportingTasks = profile ? allTasks.filter((t) => t.reportToId === profile.id) : []
  const [error] = useState("")

  const isLoading = authLoading || (profile?.role === "employee" && tasksLoading && !tasksData)

  const handleUpdateStatus = async (taskId: string, status: ApiTask["status"]) => {
    try {
      const res = await fetch(`/api/tasks/${taskId}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status }),
      })
      if (!res.ok) throw new Error("Failed to update task status")
      // Optimistically update SWR cache
      mutateTasks(
        (current) =>
          current
            ? { data: current.data.map((t) => (t.id === taskId ? { ...t, status } : t)) }
            : current,
        { revalidate: false }
      )
      toast.success("Task status updated")
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed to update task status")
    }
  }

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
        <div className="lg:col-span-6 space-y-6">
          <EmployeeRecentTasks tasks={tasks} onUpdateStatus={handleUpdateStatus} title="My Tasks" />
          <EmployeeRecentTasks
            tasks={reportingTasks}
            onUpdateStatus={handleUpdateStatus}
            title="Tasks Reporting to Me"
          />
        </div>
        <div className="lg:col-span-4">
          {employee && (
            <EmployeeProfile
              employee={employee}
              onUpdate={(updated) => mutateEmployee({ employee: updated }, { revalidate: false })}
            />
          )}
        </div>
      </div>
    </>
  )
}
