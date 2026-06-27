"use client"

import { useState, useEffect, useCallback } from "react"
import { StatCard } from "@/components/widgets/StatCard"
import { PerformanceTable } from "@/components/widgets/PerformanceTable"
import { AnalyticsSection } from "@/components/dashboard/AnalyticsSection"
import {
  Users,
  GraduationCap,
  ClipboardList,
  Clock,
  Download,
  CalendarDays,
} from "lucide-react"
import { Button } from "@/components/ui/button"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { toast } from "sonner"

interface DashboardStats {
  stats: {
    totalEmployees: { value: number; change: string }
    totalInterns: { value: number; change: string }
    activeTasks: { value: number; change: string }
    missedTasks: { value: number; change: string }
  }
  monthlyData: { name: string; completed: number }[]
  statusData: { name: string; value: number; color: string; percent: string }[]
  totalTasks: number
  performance: {
    rank: number
    name: string
    role: string
    tasksGiven: number
    completed: number
    missed: number
    score: number
    avatar: string
  }[]
}

export default function AdminDashboard() {
  const [data, setData] = useState<DashboardStats | null>(null)
  const [loading, setLoading] = useState(true)
  const [year, setYear] = useState(new Date().getFullYear())
  const [month, setMonth] = useState(new Date().getMonth())

  const fetchStats = useCallback(async (selectedYear: number, selectedMonth: number) => {
    try {
      setLoading(true)
      const res = await fetch(`/api/dashboard/stats?year=${selectedYear}&month=${selectedMonth}`)
      if (!res.ok) throw new Error("Failed to fetch dashboard stats")
      const json = await res.json()
      setData(json)
    } catch (err) {
      console.error("Dashboard fetch error:", err)
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    let active = true
    Promise.resolve().then(() => {
      if (active) {
        fetchStats(year, month)
      }
    })
    return () => {
      active = false
    }
  }, [year, month, fetchStats])

  const handleYearChange = (newYear: number) => {
    setYear(newYear)
  }

  const handleMonthChange = (newMonth: number) => {
    setMonth(newMonth)
  }

  const currentYear = new Date().getFullYear()
  const yearOptions = Array.from({ length: 3 }, (_, i) => currentYear - i)
  const monthOptions = [
    { value: 0, label: "Jan" },
    { value: 1, label: "Feb" },
    { value: 2, label: "Mar" },
    { value: 3, label: "Apr" },
    { value: 4, label: "May" },
    { value: 5, label: "Jun" },
    { value: 6, label: "Jul" },
    { value: 7, label: "Aug" },
    { value: 8, label: "Sep" },
    { value: 9, label: "Oct" },
    { value: 10, label: "Nov" },
    { value: 11, label: "Dec" },
  ]

  const handleExport = () => {
    if (!data) {
      toast.error("Dashboard data is still loading...")
      return
    }

    try {
      const monthLabel = monthOptions.find(m => m.value === month)?.label || ""
      const rows = [
        ["CredoTracker Dashboard Report"],
        ["Period", `${monthLabel} ${year}`],
        ["Generated At", new Date().toLocaleString()],
        [],
        ["SUMMARY METRICS"],
        ["Metric", "Value", "MoM Change"],
        ["Total Employees", data.stats.totalEmployees.value, data.stats.totalEmployees.change],
        ["Total Interns", data.stats.totalInterns.value, data.stats.totalInterns.change],
        ["Active Tasks", data.stats.activeTasks.value, data.stats.activeTasks.change],
        ["Missed Tasks", data.stats.missedTasks.value, data.stats.missedTasks.change],
        [],
        ["MONTHLY TASK COMPLETION RATE"],
        ["Month", "Completion Rate (%)"],
        ...data.monthlyData.map(m => [m.name, `${m.completed}%`]),
        [],
        ["TASK STATUS BREAKDOWN"],
        ["Status", "Count", "Percentage"],
        ...data.statusData.map(s => [s.name, s.value, s.percent]),
        [],
        ["EMPLOYEE PERFORMANCE LEADERBOARD"],
        ["Rank", "Name", "Role", "Tasks Given", "Completed", "Missed", "Score"],
        ...data.performance.map(p => [p.rank, p.name, p.role, p.tasksGiven, p.completed, p.missed, p.score])
      ]

      const csvContent = "\uFEFF" + rows.map(e => e.map(val => `"${String(val).replace(/"/g, '""')}"`).join(",")).join("\n")
      const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" })
      const url = URL.createObjectURL(blob)
      const link = document.createElement("a")
      link.setAttribute("href", url)
      link.setAttribute("download", `credotracker_dashboard_${monthLabel}_${year}.csv`)
      document.body.appendChild(link)
      link.click()
      document.body.removeChild(link)
      toast.success("Dashboard report exported successfully!")
    } catch (err) {
      console.error("Export error:", err)
      toast.error("Failed to export dashboard data.")
    }
  }

  return (
    <>
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">Dashboard</h1>
          <p className="mt-1 text-sm text-muted-foreground">Overview of your development program</p>
        </div>
        <div className="flex items-center gap-2">
          <Select value={String(month)} onValueChange={(v) => handleMonthChange(Number(v))}>
            <SelectTrigger className="h-8 w-24 text-xs gap-1.5 rounded-full border border-border">
              <CalendarDays className="size-3.5 text-muted-foreground" />
              <SelectValue placeholder="Month" />
            </SelectTrigger>
            <SelectContent>
              {monthOptions.map((m) => (
                <SelectItem key={m.value} value={String(m.value)}>{m.label}</SelectItem>
              ))}
            </SelectContent>
          </Select>

          <Select value={String(year)} onValueChange={(v) => handleYearChange(Number(v))}>
            <SelectTrigger className="h-8 w-20 text-xs gap-1.5 rounded-full border border-border">
              <SelectValue placeholder="Year" />
            </SelectTrigger>
            <SelectContent>
              {yearOptions.map((y) => (
                <SelectItem key={y} value={String(y)}>{y}</SelectItem>
              ))}
            </SelectContent>
          </Select>

          <Button variant="outline" size="sm" className="gap-1.5 rounded-full" onClick={handleExport}>
            <Download className="size-3.5" />
            <span className="hidden sm:inline">Export</span>
          </Button>
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {loading || !data ? (
          <>
            {[...Array(4)].map((_, i) => (
              <div key={i} className="rounded-xl bg-card p-5 ring-1 ring-foreground/5 animate-pulse">
                <div className="space-y-3">
                  <div className="h-4 w-24 bg-muted rounded" />
                  <div className="h-7 w-16 bg-muted rounded" />
                  <div className="h-3 w-32 bg-muted rounded" />
                </div>
              </div>
            ))}
          </>
        ) : (
          <>
            <StatCard
              title="Total Employees"
              value={String(data.stats.totalEmployees.value)}
              change={data.stats.totalEmployees.change}
              icon={Users}
              iconColor="text-indigo-600 dark:text-indigo-400"
              iconBg="bg-indigo-100/50 dark:bg-indigo-900/20"
            />
            <StatCard
              title="Total Interns"
              value={String(data.stats.totalInterns.value)}
              change={data.stats.totalInterns.change}
              icon={GraduationCap}
              iconColor="text-blue-600 dark:text-blue-400"
              iconBg="bg-blue-100/50 dark:bg-blue-900/20"
            />
            <StatCard
              title="Active Tasks"
              value={String(data.stats.activeTasks.value)}
              change={data.stats.activeTasks.change}
              icon={ClipboardList}
              iconColor="text-emerald-600 dark:text-emerald-400"
              iconBg="bg-emerald-100/50 dark:bg-emerald-900/20"
            />
            <StatCard
              title="Missed Tasks"
              value={String(data.stats.missedTasks.value)}
              change={data.stats.missedTasks.change}
              icon={Clock}
              iconColor="text-red-600 dark:text-red-400"
              iconBg="bg-red-100/50 dark:bg-red-900/20"
            />
          </>
        )}
      </div>

      <AnalyticsSection
        monthlyData={data?.monthlyData ?? []}
        statusData={data?.statusData ?? []}
        totalTasks={data?.totalTasks ?? 0}
        year={year}
        onYearChange={handleYearChange}
        loading={loading}
      />

      <PerformanceTable
        data={data?.performance ?? []}
        loading={loading}
      />
    </>
  )
}
