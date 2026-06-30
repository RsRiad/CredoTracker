"use client"

import { useState, useEffect, useCallback, useMemo } from "react"
import { toast } from "sonner"
import { FeedEntry } from "../TeamFeedList"
import { WorkLogSubmitData, WORK_TYPES } from "../TodayLogForm"

interface DashboardStats {
  streakCount: number
  weeklyStatus: boolean[]
  summary: {
    logsSubmitted: number
    consistency: number
    missedDays: number
    mostUsedType: string
  }
}

export type TabId = "daily" | "my-logs" | "team-feed" | "calendar" | "analytics"

export function useWorkLogDashboard(userId: string, userName: string) {
  const [activeTab, setActiveTab] = useState<TabId>("daily")
  const [selectedFilter, setSelectedFilter] = useState<string>("All")

  // State for user's logs
  const [logsList, setLogsList] = useState<FeedEntry[]>([])
  const [submitting, setSubmitting] = useState(false)
  const [loadingData, setLoadingData] = useState(true)

  // Stats state loaded from API
  const [stats, setStats] = useState<DashboardStats>({
    streakCount: 0,
    weeklyStatus: [false, false, false, false, false, false, false],
    summary: {
      logsSubmitted: 0,
      consistency: 100,
      missedDays: 0,
      mostUsedType: "N/A"
    }
  })

  // Filters state
  const [searchQuery, setSearchQuery] = useState("")
  const [filterType, setFilterType] = useState("All")

  // Calendar state
  const [currentMonth, setCurrentMonth] = useState(new Date())

  const streakCount = stats.streakCount
  const weeklyStatus = stats.weeklyStatus

  // ------------------------------------------------------------------
  // Data fetching
  // ------------------------------------------------------------------
  const reloadData = useCallback(async () => {
    const [logsRes, statsRes] = await Promise.all([
      fetch("/api/work-logs"),
      fetch(`/api/work-logs/stats?userId=${userId}`)
    ])

    if (logsRes.ok) {
      const logsData = await logsRes.json()
      setLogsList(logsData.data || [])
    }

    if (statsRes.ok) {
      const statsData = await statsRes.json()
      setStats(statsData)
    }
  }, [userId])

  useEffect(() => {
    let active = true
    const loadDashboardData = async () => {
      try {
        setLoadingData(true)
        await reloadData()
      } catch (err) {
        console.error("Failed to load dashboard logs or stats:", err)
      } finally {
        if (active) setLoadingData(false)
      }
    }

    loadDashboardData()
    return () => { active = false }
  }, [reloadData])

  // ------------------------------------------------------------------
  // Today's log derived data
  // ------------------------------------------------------------------
  const todayStr = new Date().toISOString().split("T")[0]
  const todayEntry = logsList.find(
    l => l.userId === userId && l.date === todayStr
  )
  const todayLog: WorkLogSubmitData | null = todayEntry ? {
    workType: todayEntry.workType,
    description: todayEntry.description,
    output: todayEntry.output,
    companyBenefit: todayEntry.companyBenefit,
    attachmentUrl: todayEntry.attachmentUrl
  } : null

  // ------------------------------------------------------------------
  // Handlers
  // ------------------------------------------------------------------
  const handleSaveLog = useCallback(async (data: WorkLogSubmitData) => {
    setSubmitting(true)
    try {
      const todayStr = new Date().toISOString().split("T")[0]
      const todayEntry = logsList.find(
        l => l.userId === userId && l.date === todayStr
      )

      let res
      if (todayEntry) {
        // Edit existing log for today
        res = await fetch(`/api/work-logs/${todayEntry.id}`, {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(data)
        })
      } else {
        // Create new log for today
        res = await fetch("/api/work-logs", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(data)
        })
      }

      if (!res.ok) {
        const errData = await res.json()
        throw new Error(errData.error || "Failed to submit work log")
      }

      toast.success(todayEntry ? "Work log updated successfully!" : "Daily work log saved successfully!")

      // Reload logs and stats
      await reloadData()
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : "Failed to save log. Please try again."
      toast.error(message)
    } finally {
      setSubmitting(false)
    }
  }, [logsList, userId, reloadData])

  const handleEditLog = useCallback(async (logId: string, data: WorkLogSubmitData) => {
    try {
      const res = await fetch(`/api/work-logs/${logId}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data)
      })

      if (!res.ok) {
        const errData = await res.json()
        throw new Error(errData.error || "Failed to update work log")
      }

      toast.success("Work log updated successfully!")
      await reloadData()
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : "Failed to update log. Please try again."
      toast.error(message)
      throw err
    }
  }, [reloadData])

  const handleDeleteLog = useCallback(async (logId: string) => {
    try {
      const res = await fetch(`/api/work-logs/${logId}`, {
        method: "DELETE",
      })

      if (!res.ok) {
        const errData = await res.json()
        throw new Error(errData.error || "Failed to delete work log")
      }

      toast.success("Work log deleted successfully!")
      await reloadData()
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : "Failed to delete log. Please try again."
      toast.error(message)
      throw err
    }
  }, [reloadData])

  // ------------------------------------------------------------------
  // Filtering
  // ------------------------------------------------------------------
  const filteredMyLogs = useMemo(() => logsList.filter(log => {
    if (log.userName !== userName) return false
    if (filterType !== "All" && log.workType !== filterType) return false
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase()
      const desc = log.description.toLowerCase()
      const out = log.output.toLowerCase()
      const benefit = log.companyBenefit.toLowerCase()
      if (!desc.includes(q) && !out.includes(q) && !benefit.includes(q)) return false
    }
    return true
  }), [logsList, userName, filterType, searchQuery])

  const filteredTeamFeed = useMemo(() => logsList.filter(log => {
    if (filterType !== "All" && log.workType !== filterType) return false
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase()
      const name = log.userName.toLowerCase()
      const desc = log.description.toLowerCase()
      if (!name.includes(q) && !desc.includes(q)) return false
    }
    return true
  }), [logsList, filterType, searchQuery])

  // ------------------------------------------------------------------
  // Calendar helpers
  // ------------------------------------------------------------------
  const calendarDays = useMemo(() => {
    const year = currentMonth.getFullYear()
    const month = currentMonth.getMonth()
    const firstDay = new Date(year, month, 1).getDay()
    const daysInMonth = new Date(year, month + 1, 0).getDate()

    const arr: { day: number | null; status: string }[] = []
    // Pad previous month days
    for (let i = 0; i < firstDay; i++) {
      arr.push({ day: null, status: "empty" })
    }

    const todayStr = new Date().toISOString().split("T")[0]
    const monthPrefix = `${year}-${String(month + 1).padStart(2, "0")}`

    // Actual days
    for (let d = 1; d <= daysInMonth; d++) {
      const fullDateStr = `${monthPrefix}-${String(d).padStart(2, "0")}`
      const dayOfWeek = new Date(year, month, d).getDay()
      const isWeekend = dayOfWeek === 0 || dayOfWeek === 6
      const isFuture = fullDateStr > todayStr

      const hasLog = logsList.some(l => l.userId === userId && l.date === fullDateStr)

      let status = "logged"
      if (hasLog) {
        status = "logged"
      } else if (isFuture) {
        status = "future"
      } else if (isWeekend) {
        status = "weekend"
      } else {
        status = "missed"
      }

      arr.push({ day: d, status })
    }

    return arr
  }, [currentMonth, logsList, userId])

  // ------------------------------------------------------------------
  // Analytics data
  // ------------------------------------------------------------------
  const userLogsList = useMemo(() => logsList.filter(l => l.userId === userId), [logsList, userId])

  const categoryAnalyticsData = useMemo(() => {
    const getTypeTag = (typeVal: string) => {
      const matched = WORK_TYPES.find((w) => w.value === typeVal || w.label === typeVal)
      return matched || WORK_TYPES[WORK_TYPES.length - 1]
    }

    const categoryCounts = new Map<string, number>()
    userLogsList.forEach(l => {
      const tag = getTypeTag(l.workType)
      categoryCounts.set(tag.label, (categoryCounts.get(tag.label) || 0) + 1)
    })

    const data = Array.from(categoryCounts.entries()).map(([name, val]) => {
      let color = "#22c55e" // default project green
      if (name === "Bug Fix") color = "#ef4444"
      else if (name === "Feature Dev") color = "#3b82f6"
      else if (name === "Research") color = "#f59e0b"
      else if (name === "Design") color = "#ec4899"
      else if (name === "Code Review") color = "#a855f7"
      else if (name === "Testing") color = "#eab308"
      else if (name === "Documentation") color = "#14b8a6"

      return { name, value: val, color }
    })

    if (data.length === 0) {
      data.push({ name: "No Logs", value: 1, color: "var(--muted)" })
    }

    return data
  }, [userLogsList])

  const consistencyData = useMemo(() => {
    const weeklyLogsCount = [0, 0, 0, 0, 0]
    const currentMonthPrefix = `${currentMonth.getFullYear()}-${String(currentMonth.getMonth() + 1).padStart(2, "0")}`

    userLogsList.filter(l => l.date && l.date.startsWith(currentMonthPrefix)).forEach(l => {
      const day = new Date(l.date!).getDate()
      const weekIdx = Math.min(Math.floor((day - 1) / 7), 4)
      weeklyLogsCount[weekIdx]++
    })

    return weeklyLogsCount.map((count, index) => {
      const weekdaysInWeek = 5
      const rate = Math.min(Math.round((count / weekdaysInWeek) * 100), 100)
      return {
        week: `Week ${index + 1}`,
        rate
      }
    })
  }, [userLogsList, currentMonth])

  return {
    // Tab
    activeTab,
    setActiveTab,

    // Filters
    selectedFilter,
    setSelectedFilter,
    searchQuery,
    setSearchQuery,
    filterType,
    setFilterType,

    // Data
    logsList,
    loadingData,
    stats,
    streakCount,
    weeklyStatus,

    // Today
    todayEntry,
    todayLog,
    submitting,
    handleSaveLog,
    handleEditLog,
    handleDeleteLog,

    // Filtered lists
    filteredMyLogs,
    filteredTeamFeed,

    // Calendar
    currentMonth,
    setCurrentMonth,
    calendarDays,

    // Analytics
    categoryAnalyticsData,
    consistencyData,

    // User info passthrough
    userId,
  }
}

export type WorkLogDashboardHook = ReturnType<typeof useWorkLogDashboard>
