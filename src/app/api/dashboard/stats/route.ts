import { NextResponse } from "next/server"
import { createClient } from "@/lib/supabase/server"

interface MonthlyData {
  name: string
  completed: number
}

interface StatusData {
  name: string
  value: number
  color: string
  percent: string
}

interface PerformancePerson {
  rank: number
  name: string
  role: string
  tasksGiven: number
  completed: number
  missed: number
  score: number
  avatar: string
}

const MONTH_NAMES = [
  "Jan", "Feb", "Mar", "Apr", "May", "Jun",
  "Jul", "Aug", "Sep", "Oct", "Nov", "Dec",
]

interface StatItem {
  value: number
  change: string
}

interface DashboardStats {
  stats: {
    totalEmployees: StatItem
    totalInterns: StatItem
    activeTasks: StatItem
    missedTasks: StatItem
  }
  monthlyData: MonthlyData[]
  statusData: StatusData[]
  totalTasks: number
  performance: PerformancePerson[]
}

// In-memory cache for stats
interface CacheEntry {
  timestamp: number
  data: DashboardStats
}
const statsCache = new Map<string, CacheEntry>()
const CACHE_TTL_MS = 5 * 60 * 1000 // 5 minutes

export async function GET(request: Request) {
  try {
    const supabase = await createClient()

    // 1. Verify user is authenticated and has admin privileges
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const { data: userProfile } = await supabase
      .from("profiles")
      .select("role")
      .eq("id", user.id)
      .single()

    if (userProfile?.role !== "admin") {
      return NextResponse.json({ error: "Forbidden: Admins only" }, { status: 403 })
    }

    const url = new URL(request.url)
    const year = parseInt(url.searchParams.get("year") || String(new Date().getFullYear()), 10)
    const monthParam = url.searchParams.get("month")
    const month = monthParam !== null ? parseInt(monthParam, 10) : new Date().getMonth()

    // 2. Check in-memory cache
    const cacheKey = `${year}-${month}`
    const cachedEntry = statsCache.get(cacheKey)
    if (cachedEntry && (Date.now() - cachedEntry.timestamp < CACHE_TTL_MS)) {
      return NextResponse.json(cachedEntry.data)
    }

    // ── Stat Cards ─────────────────────────────────────────────

    // Month dates for the selected period
    const thisMonthStart = new Date(year, month, 1).toISOString()
    const nextMonthStart = new Date(year, month + 1, 1).toISOString()
    const lastMonthStart = new Date(year, month - 1, 1).toISOString()

    const yearStart = new Date(year, 0, 1).toISOString()
    const yearEnd = new Date(year + 1, 0, 1).toISOString()

    // Consolidated: 6 queries instead of 18+1
    const [
      empResult,
      internResult,
      tasksByCreatedResult,
      yearTasksResult,
      monthTasksResult,
      monthTasksWithAssigneeResult,
    ] = await Promise.all([
      // All employees with their created_at (for total + MoM)
      supabase.from("employees").select("id, created_at").lt("created_at", nextMonthStart),
      // All interns with their created_at (for total + MoM)
      supabase.from("interns").select("id, created_at").lt("created_at", nextMonthStart),
      // Tasks by created_at for stat cards (active/missed counts + MoM)
      supabase.from("tasks").select("id, status, created_at").lt("created_at", nextMonthStart),
      // Year tasks for monthly completion chart
      supabase.from("tasks").select("status, deadline").gte("deadline", yearStart).lt("deadline", yearEnd),
      // Month tasks for status donut
      supabase.from("tasks").select("id, status").gte("deadline", thisMonthStart).lt("deadline", nextMonthStart),
      // Month tasks with assignee for performance table + profiles
      supabase.from("tasks").select("assigned_to, status, profiles!assigned_to(id, name, avatar, role)").gte("deadline", thisMonthStart).lt("deadline", nextMonthStart),
    ])

    const employees = empResult.data || []
    const internsList = internResult.data || []
    const tasksByCreated = tasksByCreatedResult.data || []
    const yearTasks = yearTasksResult.data || []
    const monthTasks = monthTasksResult.data || []
    const allTasks = monthTasksWithAssigneeResult.data || []

    // Compute employee counts
    const empCount = employees.length
    const empsThisMonth = employees.filter(e => e.created_at >= thisMonthStart && e.created_at < nextMonthStart).length
    const empsLastMonth = employees.filter(e => e.created_at >= lastMonthStart && e.created_at < thisMonthStart).length

    // Compute intern counts
    const internCount = internsList.length
    const internsThisMonth = internsList.filter(i => i.created_at >= thisMonthStart && i.created_at < nextMonthStart).length
    const internsLastMonth = internsList.filter(i => i.created_at >= lastMonthStart && i.created_at < thisMonthStart).length

    // Compute task counts from created_at data
    const activeStatuses = new Set(["pending", "in-progress"])
    const activeTaskCount = tasksByCreated.filter(t => activeStatuses.has(t.status)).length
    const missedTaskCount = tasksByCreated.filter(t => t.status === "missed").length

    const activeThisMonth = tasksByCreated.filter(t => activeStatuses.has(t.status) && t.created_at >= thisMonthStart && t.created_at < nextMonthStart).length
    const activeLastMonth = tasksByCreated.filter(t => activeStatuses.has(t.status) && t.created_at >= lastMonthStart && t.created_at < thisMonthStart).length
    const missedThisMonth = tasksByCreated.filter(t => t.status === "missed" && t.created_at >= thisMonthStart && t.created_at < nextMonthStart).length
    const missedLastMonth = tasksByCreated.filter(t => t.status === "missed" && t.created_at >= lastMonthStart && t.created_at < thisMonthStart).length

    function calcChange(current: number, previous: number): string {
      if (previous === 0) return current > 0 ? `↑ 100% from last month` : "No change"
      const pct = Math.round(((current - previous) / previous) * 100)
      if (pct > 0) return `↑ ${pct}% from last month`
      if (pct < 0) return `↓ ${Math.abs(pct)}% from last month`
      return "No change"
    }

    const stats = {
      totalEmployees: { value: empCount, change: calcChange(empsThisMonth, empsLastMonth) },
      totalInterns: { value: internCount, change: calcChange(internsThisMonth, internsLastMonth) },
      activeTasks: { value: activeTaskCount, change: calcChange(activeThisMonth, activeLastMonth) },
      missedTasks: { value: missedTaskCount, change: calcChange(missedThisMonth, missedLastMonth) },
    }

    // ── Monthly Task Completion Chart ──────────────────────────

    const monthlyData: MonthlyData[] = MONTH_NAMES.map((name, idx) => {
      const mTasks = yearTasks.filter((t) => {
        const d = new Date(t.deadline)
        return d.getMonth() === idx
      })
      const total = mTasks.length
      const completed = mTasks.filter((t) => t.status === "completed").length
      const rate = total > 0 ? Math.round((completed / total) * 100) : 0
      return { name, completed: rate }
    })

    // ── Task Status Donut (filtered for selected month/year) ──

    const completedCount = monthTasks.filter(t => t.status === "completed").length
    const inProgressCount = monthTasks.filter(t => t.status === "in-progress").length
    const pendingCount = monthTasks.filter(t => t.status === "pending").length
    const monthMissedCount = monthTasks.filter(t => t.status === "missed").length
    const totalTasks = completedCount + inProgressCount + monthMissedCount + pendingCount

    function pct(val: number): string {
      if (totalTasks === 0) return "0%"
      return `${Math.round((val / totalTasks) * 100)}%`
    }

    const statusData: StatusData[] = [
      { name: "Completed", value: completedCount, color: "#86efac", percent: pct(completedCount) },
      { name: "In Progress", value: inProgressCount, color: "#fcd34d", percent: pct(inProgressCount) },
      { name: "Pending", value: pendingCount, color: "#93c5fd", percent: pct(pendingCount) },
      { name: "Missed", value: monthMissedCount, color: "#fca5a5", percent: pct(monthMissedCount) },
    ]

    // ── Performance Table (from the joined query result) ──

    // Aggregate per user
    const userTaskMap = new Map<string, { given: number; completed: number; missed: number }>()
    const profileMap = new Map<string, { name: string; avatar: string; role: string }>()

    for (const t of allTasks) {
      const uid = t.assigned_to
      if (!userTaskMap.has(uid)) userTaskMap.set(uid, { given: 0, completed: 0, missed: 0 })
      const entry = userTaskMap.get(uid)!
      entry.given++
      if (t.status === "completed") entry.completed++
      if (t.status === "missed") entry.missed++

      // Extract profile from the joined data
      if (!profileMap.has(uid) && t.profiles) {
        const p = Array.isArray(t.profiles) ? t.profiles[0] : t.profiles
        if (p) {
          profileMap.set(uid, { name: p.name, avatar: p.avatar || "", role: p.role })
        }
      }
    }

    // Build performance list sorted by score
    const performanceList: PerformancePerson[] = []
    for (const [uid, data] of userTaskMap.entries()) {
      const profile = profileMap.get(uid)
      if (!profile) continue
      const score = data.given > 0 ? Math.round((data.completed / data.given) * 100) : 0
      performanceList.push({
        rank: 0,
        name: profile.name,
        role: profile.role === "intern" ? "Intern" : "Employee",
        tasksGiven: data.given,
        completed: data.completed,
        missed: data.missed,
        score,
        avatar: profile.avatar,
      })
    }

    performanceList.sort((a, b) => b.score - a.score || b.completed - a.completed)
    performanceList.forEach((p, i) => (p.rank = i + 1))
    const topPerformers = performanceList.slice(0, 5)

    const resultData = {
      stats,
      monthlyData,
      statusData,
      totalTasks,
      performance: topPerformers,
    }

    statsCache.set(cacheKey, {
      timestamp: Date.now(),
      data: resultData
    })

    return NextResponse.json(resultData)
  } catch (error) {
    console.error("GET /api/dashboard/stats error:", error)
    return NextResponse.json(
      { error: "Failed to fetch dashboard stats" },
      { status: 500 }
    )
  }
}
