"use client"

import { useState, useEffect } from "react"
import { useAuth } from "@/components/providers/auth-provider"
import { InternStats, InternTasks, InternProfile } from "./_components"
import type { Task } from "@/lib/tasks"
import type { Intern } from "@/lib/interns"
import { SkeletonDashboard } from "@/components/widgets/Skeletons"
import { toast } from "sonner"
import Link from "next/link"
import { ChevronRight, ClipboardList } from "lucide-react"

export default function InternDashboard() {
  const { profile, loading: authLoading } = useAuth()
  const [intern, setIntern] = useState<Intern | null>(() => {
    if (typeof window !== "undefined") {
      const cached = localStorage.getItem("cached_intern")
      if (cached) {
        try { return JSON.parse(cached) } catch {}
      }
    }
    return null
  })
  const [tasks, setTasks] = useState<Task[]>(() => {
    if (typeof window !== "undefined") {
      const cached = localStorage.getItem("cached_intern_tasks")
      if (cached) {
        try { return JSON.parse(cached) } catch {}
      }
    }
    return []
  })
  const [loadingData, setLoadingData] = useState(() => {
    if (typeof window !== "undefined") {
      const cached = localStorage.getItem("cached_intern")
      if (cached) return false
    }
    return true
  })
  const [error, setError] = useState("")

  const isLoading = authLoading || (profile?.role === "intern" && loadingData)

  useEffect(() => {
    if (authLoading) return
    if (!profile || profile.role !== "intern") {
      return
    }

    let cancelled = false
    const fetchData = async () => {
      if (!intern || tasks.length === 0) {
        setLoadingData(true)
      }

      try {
        const internRes = await fetch(`/api/interns/${profile.id}`)
        if (cancelled) return
        if (!internRes.ok) throw new Error("Failed to fetch intern details")
        const internData = await internRes.json()
        setIntern(internData.intern)
        localStorage.setItem("cached_intern", JSON.stringify(internData.intern))

        const tasksRes = await fetch("/api/tasks")
        if (cancelled) return
        if (!tasksRes.ok) throw new Error("Failed to fetch tasks")
        const tasksData = await tasksRes.json()
        const fetchedTasks = tasksData.data || []
        setTasks(fetchedTasks)
        localStorage.setItem("cached_intern_tasks", JSON.stringify(fetchedTasks))
      } catch (err) {
        if (!cancelled) {
          setError(err instanceof Error ? err.message : "Failed to load dashboard data")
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
  }, [profile, authLoading])

  const handleUpdateStatus = async (taskId: string, status: Task["status"]) => {
    try {
      const res = await fetch(`/api/tasks/${taskId}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status }),
      })
      if (!res.ok) throw new Error("Failed to update task status")
      setTasks((prev) => {
        const updated = prev.map((t) => (t.id === taskId ? { ...t, status } : t))
        localStorage.setItem("cached_intern_tasks", JSON.stringify(updated))
        return updated
      })
      toast.success("Task status updated")
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed to update task status")
    }
  }

  if (isLoading) {
    return <SkeletonDashboard />
  }

  if (error) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[50vh] gap-4">
        <p className="text-destructive">{error}</p>
      </div>
    )
  }

  if (!profile || !intern) {
    return (
      <div className="flex items-center justify-center min-h-[50vh]">
        <p className="text-muted-foreground">Intern profile not found.</p>
      </div>
    )
  }

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">
            Welcome back, {intern.name.split(" ")[0]}
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Here&apos;s your task progress and activity overview
          </p>
        </div>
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
        <Link href="/intern/work-logs" className="w-full sm:w-auto shrink-0">
          <button className="w-full sm:w-auto h-10 px-4 rounded-xl bg-primary hover:bg-primary/95 text-primary-foreground text-sm font-semibold tracking-tight transition-colors flex items-center justify-center gap-2 cursor-pointer">
            Go to Work Log
            <ChevronRight className="size-4" />
          </button>
        </Link>
      </div>

      {/* <InternStats tasks={tasks} internName={intern.name} /> */}

      <InternTasks tasks={tasks} onUpdateStatus={handleUpdateStatus} />

      <InternProfile intern={intern} tasks={tasks} />
    </div>
  )
}
